import type { Request } from 'express';
import type { AuthProvider } from '@app/contracts';

export interface VerifiedIdentity {
    provider: AuthProvider;
    subject: string;
    email: string | null;
    emailVerified: boolean;
    displayName: string | null;
}

export interface ClientContext {
    userAgent: string | null;
    ip: string | null;
}

export interface AuthUser {
    id: string;
}

export interface AccessTokenClaims {
    sub: string;
    typ: 'access';
    jti: string;
    iss: string;
    aud: string;
    iat: number;
    exp: number;
}

export function clientContext(req: Request): ClientContext {
    const userAgent = req.headers['user-agent'];
    return {
        userAgent: typeof userAgent === 'string' ? userAgent.slice(0, 512) : null,
        ip: req.ip ?? null,
    };
}
