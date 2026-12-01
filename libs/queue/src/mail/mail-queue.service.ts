import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import type { Queue } from 'bullmq';
import { MAIL_QUEUE } from './constants/mail-queue.constant.js';
import { MailJob } from './enums/mail-job.enum.js';
import type { CodeMailJobDto } from './dto/code-mail.dto.js';
import type { WelcomeMailJobDto } from './dto/welcome-mail.dto.js';
import type { CodeMailJobName } from './types/code-mail-job-name.type.js';

@Injectable()
export class MailQueue {
    constructor(@InjectQueue(MAIL_QUEUE) private readonly queue: Queue) {}

    async sendSignInCode(job: CodeMailJobDto): Promise<void> {
        return await this.addCode(MailJob.SIGN_IN_CODE, job);
    }

    async sendVerificationCode(job: CodeMailJobDto): Promise<void> {
        return await this.addCode(MailJob.VERIFY_EMAIL_CODE, job);
    }

    async sendPasswordResetCode(job: CodeMailJobDto): Promise<void> {
        return await this.addCode(MailJob.PASSWORD_RESET_CODE, job);
    }

    async sendWelcome(job: WelcomeMailJobDto): Promise<void> {
        await this.queue.add(MailJob.WELCOME, job, { jobId: `welcome-${job.userId}` });
    }

    private async addCode(name: CodeMailJobName, job: CodeMailJobDto): Promise<void> {
        await this.queue.add(name, job, { removeOnComplete: true, removeOnFail: { age: 3600 } });
    }
}
