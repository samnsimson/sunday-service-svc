import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import type { Queue } from 'bullmq';
import { PROCESS_SERMON_JOB } from './constants/process-sermon-job.constant.js';
import { SERMON_PROCESSING_QUEUE } from './constants/sermon-processing-queue.constant.js';
import type { ProcessSermonJob } from './jobs/process-sermon.job.js';
import { processSermonJobId } from './utils/process-sermon-job-id.util.js';

@Injectable()
export class SermonQueue {
    constructor(@InjectQueue(SERMON_PROCESSING_QUEUE) private readonly queue: Queue<ProcessSermonJob>) {}

    async enqueueProcessing(sermonId: string, attempt: number): Promise<void> {
        await this.queue.add(PROCESS_SERMON_JOB, { sermonId }, { jobId: processSermonJobId(sermonId, attempt) });
    }
}
