import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { addMinutes, isPast } from 'date-fns';
import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import { ErrorCode, OtpPurpose } from '@app/contracts';
import { AppConfigService, AppException, maskEmail } from '@app/core';
import { type EmailOtpEntity, EmailOtpsRepository, type TransactionalAdapterTypeOrm, TransactionHost } from '@app/database';
import { type CodeMailJob, MailQueue } from '@app/queue';

export const OTP_MAX_ATTEMPTS = 5;

export function generateOtpCode(): string {
    return randomInt(0, 1_000_000).toString().padStart(6, '0');
}

// SPEC-GAP: status codes for OTP failures aren't specified. Invalid/expired → 401, locked → 429.
@Injectable()
export class OtpService {
    private readonly logger = new Logger(OtpService.name);
    private readonly senders: Record<OtpPurpose, (job: CodeMailJob) => Promise<void>> = {
        [OtpPurpose.SIGN_IN]: (job) => this.mailQueue.sendSignInCode(job),
        [OtpPurpose.VERIFY_EMAIL]: (job) => this.mailQueue.sendVerificationCode(job),
        [OtpPurpose.RESET_PASSWORD]: (job) => this.mailQueue.sendPasswordResetCode(job),
    };

    constructor(
        private readonly emailOtpRepo: EmailOtpsRepository,
        private readonly mailQueue: MailQueue,
        private readonly configService: AppConfigService,
        private readonly txHost: TransactionHost<TransactionalAdapterTypeOrm>,
    ) {}

    hash(email: string, code: string): string {
        const secret = this.configService.get('authConfig.otpHmacSecret');
        return createHmac('sha256', secret).update(`${email.toLowerCase()}:${code}`).digest('hex');
    }

    async send(purpose: OtpPurpose, email: string, requestedIp: string | null): Promise<void> {
        const code = generateOtpCode();
        const expiresAt = await this.store(purpose, email, code, requestedIp);
        await this.enqueue(purpose, { email, code, expiresAt: expiresAt.toISOString() });
    }

    async verify(purpose: OtpPurpose, email: string, code: string): Promise<void> {
        const otp = await this.emailOtpRepo.findLatestUnconsumed(email, purpose);
        if (!otp) throw this.invalid();
        this.assertUsable(otp);
        const attempts = await this.emailOtpRepo.registerAttempt(otp.id, OTP_MAX_ATTEMPTS);
        if (attempts === null) throw this.locked();
        if (!this.matches(otp.codeHash, email, code)) {
            throw attempts >= OTP_MAX_ATTEMPTS ? this.locked() : this.invalid();
        }
        if (!(await this.emailOtpRepo.consume(otp.id))) throw this.invalid();
    }

    private async store(purpose: OtpPurpose, email: string, code: string, requestedIp: string | null): Promise<Date> {
        const expiresAt = addMinutes(new Date(), this.configService.get('authConfig.otpTtlMinutes'));
        await this.txHost.withTransaction(async () => {
            await this.emailOtpRepo.supersedeUnconsumed(email, purpose);
            await this.emailOtpRepo.create({ email, purpose, codeHash: this.hash(email, code), expiresAt, requestedIp });
        });
        return expiresAt;
    }

    private async enqueue(purpose: OtpPurpose, job: CodeMailJob): Promise<void> {
        try {
            await this.senders[purpose](job);
        } catch (err) {
            this.logger.error(`Queueing ${purpose} code email to ${maskEmail(job.email)} failed: ${err instanceof Error ? err.message : 'unknown error'}`);
        }
    }

    private assertUsable(otp: EmailOtpEntity): void {
        if (otp.attempts >= OTP_MAX_ATTEMPTS) throw this.locked();
        if (isPast(otp.expiresAt)) {
            throw AppException.unauthorized('This code has expired. Request a new one.', ErrorCode.OTP_EXPIRED);
        }
    }

    private matches(codeHash: string, email: string, code: string): boolean {
        const expected = Buffer.from(codeHash, 'hex');
        const actual = Buffer.from(this.hash(email, code), 'hex');
        return expected.length === actual.length && timingSafeEqual(expected, actual);
    }

    private invalid(): AppException {
        return AppException.unauthorized('That code is not right. Check it and try again.', ErrorCode.OTP_INVALID);
    }

    private locked(): AppException {
        return new AppException(ErrorCode.OTP_LOCKED, 'Too many attempts. Request a new code.', HttpStatus.TOO_MANY_REQUESTS);
    }
}
