import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { type Job, UnrecoverableError } from 'bullmq';
import { isPast, parseISO } from 'date-fns';
import { LoggingUtils } from '@app/core';
import { AccountMailer } from '@app/mail';
import { CodeMailJobDto, type CodeMailJobName, MAIL_QUEUE, MailJob, QueueUtils, WelcomeMailJobDto } from '@app/queue';

type CodeSender = (email: string, code: string) => Promise<void>;

@Processor(MAIL_QUEUE, { concurrency: 5 })
export class MailProcessor extends WorkerHost {
    private readonly logger = new Logger(MailProcessor.name);
    private readonly codeSenders: Record<CodeMailJobName, CodeSender> = {
        [MailJob.SIGN_IN_CODE]: (email, code) => this.mailer.sendSignInCode(email, code),
        [MailJob.VERIFY_EMAIL_CODE]: (email, code) => this.mailer.sendVerificationCode(email, code),
        [MailJob.PASSWORD_RESET_CODE]: (email, code) => this.mailer.sendPasswordResetCode(email, code),
    };

    constructor(private readonly mailer: AccountMailer) {
        super();
    }

    async process(job: Job): Promise<void> {
        if (job.name === MailJob.WELCOME) return this.sendWelcome(job);
        const send = this.codeSenders[job.name as CodeMailJobName];
        if (!send) throw new UnrecoverableError(`Unknown mail job: ${job.name}`);
        return this.sendCode(job, send);
    }

    private async sendWelcome(job: Job): Promise<void> {
        const { email, displayName } = await QueueUtils.parseJobData(WelcomeMailJobDto, job.data);
        await this.mailer.sendWelcome(email, displayName ?? null);
    }

    private async sendCode(job: Job, send: CodeSender): Promise<void> {
        const { email, code, expiresAt } = await QueueUtils.parseJobData(CodeMailJobDto, job.data);
        if (isPast(parseISO(expiresAt))) {
            this.logger.warn(`Skipping expired ${job.name} email to ${LoggingUtils.maskEmail(email)}`);
            return;
        }
        await send(email, code);
    }
}
