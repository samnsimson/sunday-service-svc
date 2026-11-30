import { z } from 'zod';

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
export const SermonStatusSchema = z.enum(Object.values(SermonStatus) as [SermonStatus, ...SermonStatus[]]);

export const Translation = {
    KJV: 'KJV',
    WEB: 'WEB',
} as const;
export type Translation = (typeof Translation)[keyof typeof Translation];
export const TranslationSchema = z.enum(Object.values(Translation) as [Translation, ...Translation[]]);

export const AuthProvider = {
    APPLE: 'apple',
    GOOGLE: 'google',
    EMAIL: 'email',
} as const;
export type AuthProvider = (typeof AuthProvider)[keyof typeof AuthProvider];
export const AuthProviderSchema = z.enum(Object.values(AuthProvider) as [AuthProvider, ...AuthProvider[]]);
