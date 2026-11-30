import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { type Job, UnrecoverableError } from 'bullmq';
import { maskEmail } from '@app/core';
import { AccountMailer } from '@app/mail';
import { CodeMailJob, type CodeMailJobName, MAIL_QUEUE, MailJob, parseJobData, WelcomeMailJob } from '@app/queue';

@Processor(MAIL_QUEUE, { concurrency: 5 })
export class MailProcessor extends WorkerHost {
    private readonly logger = new Logger(MailProcessor.name);
    private readonly codeSenders: Record<CodeMailJobName, (email: string, code: string) => Promise<void>> = {
        [MailJob.SIGN_IN_CODE]: (email, code) => this.mailer.sendSignInCode(email, code),
        [MailJob.VERIFY_EMAIL_CODE]: (email, code) => this.mailer.sendVerificationCode(email, code),
        [MailJob.PASSWORD_RESET_CODE]: (email, code) => this.mailer.sendPasswordResetCode(email, code),
    };

    constructor(private readonly mailer: AccountMailer) {
        super();
    }

    async process(job: Job): Promise<void> {
        const name = job.name as MailJob;
        if (name === MailJob.WELCOME) {
            const { email, displayName } = await parseJobData(WelcomeMailJob, job.data);
            return this.mailer.sendWelcome(email, displayName ?? null);
        }
        const send = this.codeSenders[name];
        if (!send) throw new UnrecoverableError(`Unknown mail job: ${job.name}`);
        const { email, code, expiresAt } = await parseJobData(CodeMailJob, job.data);
        if (new Date(expiresAt).getTime() <= Date.now()) {
            this.logger.warn(`Skipping expired ${job.name} email to ${maskEmail(email)}`);
            return;
        }
        await send(email, code);
    }
}
