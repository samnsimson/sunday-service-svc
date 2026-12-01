import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { MailQueue } from './mail-queue.service.js';
import { MAIL_QUEUE } from './constants/mail-queue.constant.js';

@Module({
    imports: [BullModule.registerQueue({ name: MAIL_QUEUE })],
    providers: [MailQueue],
    exports: [MailQueue, BullModule],
})
export class MailQueueModule {}
