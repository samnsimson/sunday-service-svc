export const Translation = {
    KJV: 'KJV',
    WEB: 'WEB',
} as const;
export type Translation = (typeof Translation)[keyof typeof Translation];
