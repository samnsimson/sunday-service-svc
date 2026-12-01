export interface NewUser {
    email: string | null;
    emailVerifiedAt: Date | null;
    displayName: string | null;
    passwordHash?: string | null;
}
