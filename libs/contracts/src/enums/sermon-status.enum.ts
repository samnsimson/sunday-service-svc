export const SermonStatus = {
    RECORDING: 'recording',
    UPLOADING: 'uploading',
    TRANSCRIBING: 'transcribing',
    EXTRACTING: 'extracting',
    SUMMARIZING: 'summarizing',
    READY: 'ready',
    FAILED: 'failed',
} as const;
export type SermonStatus = (typeof SermonStatus)[keyof typeof SermonStatus];
