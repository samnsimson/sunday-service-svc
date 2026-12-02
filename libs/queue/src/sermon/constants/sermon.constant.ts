export const PIPELINE_STEPS = ['merge-audio', 'transcribe', 'find-segment', 'extract-verses', 'generate-notes', 'save-notes'] as const;

export const PROCESS_SERMON_JOB = 'process-sermon';

export const SERMON_PROCESSING_QUEUE = 'sermon-processing';
