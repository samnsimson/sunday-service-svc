import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import type { Queue } from 'bullmq';
import { MAIL_QUEUE } from './constants/mail-queue.constant.js';
import { MailJob } from './enums/mail-job.enum.js';
import type { CodeMailJob } from './jobs/code-mail.job.js';
import type { WelcomeMailJob } from './jobs/welcome-mail.job.js';
import type { CodeMailJobName } from './types/code-mail-job-name.type.js';

@Injectable()
export class MailQueue {
    constructor(@InjectQueue(MAIL_QUEUE) private readonly queue: Queue) {}

    sendSignInCode(job: CodeMailJob): Promise<void> {
        return this.addCode(MailJob.SIGN_IN_CODE, job);
    }

    sendVerificationCode(job: CodeMailJob): Promise<void> {
        return this.addCode(MailJob.VERIFY_EMAIL_CODE, job);
    }

    sendPasswordResetCode(job: CodeMailJob): Promise<void> {
        return this.addCode(MailJob.PASSWORD_RESET_CODE, job);
    }

    async sendWelcome(job: WelcomeMailJob): Promise<void> {
        await this.queue.add(MailJob.WELCOME, job, { jobId: `welcome-${job.userId}` });
    }

    private async addCode(name: CodeMailJobName, job: CodeMailJob): Promise<void> {
        // The payload carries a live code: drop failed jobs soon after the code itself would expire.
        await this.queue.add(name, job, { removeOnComplete: true, removeOnFail: { age: 3600 } });
    }
}
