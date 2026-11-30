import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import type { Queue } from 'bullmq';
import { MAIL_QUEUE, SEND_OTP_MAIL_JOB, type SendOtpMailJob } from './mail.jobs.js';

@Injectable()
export class MailQueue {
    constructor(@InjectQueue(MAIL_QUEUE) private readonly queue: Queue) {}

    async sendOtp(job: SendOtpMailJob): Promise<void> {
        // The payload carries a live code: drop failed jobs soon after the code itself would expire.
        await this.queue.add(SEND_OTP_MAIL_JOB, job, { removeOnComplete: true, removeOnFail: { age: 3600 } });
    }
}
