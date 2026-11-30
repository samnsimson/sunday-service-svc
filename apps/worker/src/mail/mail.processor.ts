import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { type Job, UnrecoverableError } from 'bullmq';
import { maskEmail } from '@app/core';
import { OtpMailer } from '@app/mail';
import { MAIL_QUEUE, parseJobData, SEND_OTP_MAIL_JOB, SendOtpMailJob } from '@app/queue';

@Processor(MAIL_QUEUE, { concurrency: 5 })
export class MailProcessor extends WorkerHost {
    private readonly logger = new Logger(MailProcessor.name);

    constructor(private readonly otpMailer: OtpMailer) {
        super();
    }

    async process(job: Job): Promise<void> {
        switch (job.name) {
            case SEND_OTP_MAIL_JOB:
                return this.sendOtp(await parseJobData(SendOtpMailJob, job.data));
            default:
                throw new UnrecoverableError(`Unknown mail job: ${job.name}`);
        }
    }

    private async sendOtp({ email, code, expiresAt }: SendOtpMailJob): Promise<void> {
        if (new Date(expiresAt).getTime() <= Date.now()) {
            this.logger.warn(`Skipping expired sign-in code email to ${maskEmail(email)}`);
            return;
        }
        await this.otpMailer.send(email, code);
    }
}
