import { z } from 'zod';

export const SERMON_PROCESSING_QUEUE = 'sermon-processing';
export const PROCESS_SERMON_JOB = 'process-sermon';

/** Pipeline steps, in order. `fromStep` resumes a failed sermon at one of them. */
export const PIPELINE_STEPS = ['merge-audio', 'transcribe', 'find-segment', 'extract-verses', 'generate-notes', 'save-notes'] as const;
export type PipelineStep = (typeof PIPELINE_STEPS)[number];

export const ProcessSermonJobSchema = z.object({
    sermonId: z.uuid(),
    fromStep: z.enum(PIPELINE_STEPS).optional(),
});
export type ProcessSermonJob = z.infer<typeof ProcessSermonJobSchema>;

/** `jobId = sermonId:{attempt}` stops the same attempt from being queued twice. */
export const processSermonJobId = (sermonId: string, attempt: number) => `${sermonId}:${attempt}`;
