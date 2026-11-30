import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ErrorCode } from '@app/contracts';
import { type AppConfig, AppException, maskEmail } from '@app/core';
import { EmailOtpsRepository, type TransactionalAdapterTypeOrm, TransactionHost } from '@app/database';
import { OtpMailer } from '@app/mail';

export const OTP_MAX_ATTEMPTS = 5;

export function generateOtpCode(): string {
    return randomInt(0, 1_000_000).toString().padStart(6, '0');
}

// SPEC-GAP: status codes for OTP failures aren't specified. Invalid/expired → 401, locked → 429.
@Injectable()
export class OtpService {
    private readonly logger = new Logger(OtpService.name);

    constructor(
        private readonly otps: EmailOtpsRepository,
        private readonly mailer: OtpMailer,
        private readonly config: ConfigService<AppConfig, true>,
        private readonly txHost: TransactionHost<TransactionalAdapterTypeOrm>,
    ) {}

    hash(email: string, code: string): string {
        const secret = this.config.get('authConfig.otpHmacSecret', { infer: true });
        return createHmac('sha256', secret).update(`${email.toLowerCase()}:${code}`).digest('hex');
    }

    async start(email: string, requestedIp: string | null): Promise<void> {
        const code = generateOtpCode();
        const ttlMinutes = this.config.get('authConfig.otpTtlMinutes', { infer: true });

        await this.txHost.withTransaction(async () => {
            await this.otps.supersedeUnconsumed(email);
            await this.otps.create({ email, codeHash: this.hash(email, code), expiresAt: new Date(Date.now() + ttlMinutes * 60_000), requestedIp });
        });

        try {
            await this.mailer.send(email, code);
        } catch (err) {
            // SPEC-GAP: sent inline; move to a queue if provider latency becomes a problem.
            this.logger.error(`Sign-in code email to ${maskEmail(email)} failed: ${err instanceof Error ? err.message : 'unknown error'}`);
        }
    }

    async verify(email: string, code: string): Promise<void> {
        const otp = await this.otps.findLatestUnconsumed(email);
        if (!otp) throw this.invalid();
        if (otp.attempts >= OTP_MAX_ATTEMPTS) throw this.locked();
        if (otp.expiresAt.getTime() <= Date.now()) {
            throw AppException.unauthorized('This code has expired. Request a new one.', ErrorCode.OTP_EXPIRED);
        }

        const attempts = await this.otps.registerAttempt(otp.id, OTP_MAX_ATTEMPTS);
        if (attempts === null) throw this.locked();

        const expected = Buffer.from(otp.codeHash, 'hex');
        const actual = Buffer.from(this.hash(email, code), 'hex');
        if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
            throw attempts >= OTP_MAX_ATTEMPTS ? this.locked() : this.invalid();
        }

        if (!(await this.otps.consume(otp.id))) throw this.invalid();
    }

    private invalid(): AppException {
        return AppException.unauthorized('That code is not right. Check it and try again.', ErrorCode.OTP_INVALID);
    }

    private locked(): AppException {
        return new AppException(ErrorCode.OTP_LOCKED, 'Too many attempts. Request a new code.', HttpStatus.TOO_MANY_REQUESTS);
    }
}
