import { Module } from '@nestjs/common';
import { MailModule } from '@app/mail';
import { MailQueueModule } from '@app/queue';
import { MailProcessor } from './mail.processor.js';

@Module({
    imports: [MailQueueModule, MailModule],
    providers: [MailProcessor],
})
export class MailWorkerModule {}
