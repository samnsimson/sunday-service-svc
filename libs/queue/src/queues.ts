import { IsIn, IsOptional, IsUUID } from 'class-validator';

export const SERMON_PROCESSING_QUEUE = 'sermon-processing';
export const PROCESS_SERMON_JOB = 'process-sermon';

export const PIPELINE_STEPS = ['merge-audio', 'transcribe', 'find-segment', 'extract-verses', 'generate-notes', 'save-notes'] as const;
export type PipelineStep = (typeof PIPELINE_STEPS)[number];

export class ProcessSermonJob {
    @IsUUID()
    sermonId: string;

    @IsOptional()
    @IsIn(PIPELINE_STEPS)
    fromStep?: PipelineStep;
}

export const processSermonJobId = (sermonId: string, attempt: number) => `${sermonId}-${attempt}`;
