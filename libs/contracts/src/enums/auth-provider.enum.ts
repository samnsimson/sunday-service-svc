export const AuthProvider = {
    APPLE: 'apple',
    GOOGLE: 'google',
    EMAIL: 'email',
} as const;
export type AuthProvider = (typeof AuthProvider)[keyof typeof AuthProvider];
