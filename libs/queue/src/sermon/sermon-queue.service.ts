import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import type { Queue } from 'bullmq';
import { PROCESS_SERMON_JOB, SERMON_PROCESSING_QUEUE } from './constants/sermon.constant.js';
import type { ProcessSermonJob } from './jobs/process-sermon.job.js';
import { SermonQueueUtils } from './utils/sermon-queue.util.js';

@Injectable()
export class SermonQueue {
    constructor(@InjectQueue(SERMON_PROCESSING_QUEUE) private readonly queue: Queue<ProcessSermonJob>) {}

    async enqueueProcessing(sermonId: string, attempt: number): Promise<void> {
        await this.queue.add(PROCESS_SERMON_JOB, { sermonId }, { jobId: SermonQueueUtils.processSermonJobId(sermonId, attempt) });
    }
}
