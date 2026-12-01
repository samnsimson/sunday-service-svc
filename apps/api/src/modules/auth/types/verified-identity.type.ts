import type { AuthProvider } from '@app/contracts';

export interface VerifiedIdentity {
    provider: AuthProvider;
    subject: string;
    email: string | null;
    emailVerified: boolean;
    displayName: string | null;
}
