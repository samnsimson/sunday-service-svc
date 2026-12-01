import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { SERMON_PROCESSING_QUEUE } from './constants/sermon-processing-queue.constant.js';
import { SermonQueue } from './sermon-queue.service.js';

@Module({
    imports: [BullModule.registerQueue({ name: SERMON_PROCESSING_QUEUE })],
    providers: [SermonQueue],
    exports: [SermonQueue, BullModule],
})
export class SermonQueueModule {}
