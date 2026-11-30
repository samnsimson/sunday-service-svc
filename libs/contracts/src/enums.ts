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

export const Translation = {
    KJV: 'KJV',
    WEB: 'WEB',
} as const;
export type Translation = (typeof Translation)[keyof typeof Translation];

export const AuthProvider = {
    APPLE: 'apple',
    GOOGLE: 'google',
    EMAIL: 'email',
} as const;
export type AuthProvider = (typeof AuthProvider)[keyof typeof AuthProvider];
