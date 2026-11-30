import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { type JWTPayload, type JWTVerifyGetKey, jwtVerify } from 'jose';
import { AuthProvider } from '@app/contracts';
import { type AppConfig, AppException } from '@app/core';
import type { GoogleSignInDto } from '../dto/index.js';
import type { VerifiedIdentity } from '../types/auth.types.js';
import { GOOGLE_ISSUERS, GOOGLE_JWKS } from './jwks.providers.js';

interface GoogleClaims extends JWTPayload {
    email?: string;
    email_verified?: boolean;
    name?: string;
}

@Injectable()
export class GoogleIdTokenVerifier {
    constructor(
        @Inject(GOOGLE_JWKS) private readonly jwks: JWTVerifyGetKey,
        private readonly config: ConfigService<AppConfig, true>,
    ) {}

    async verify({ idToken }: GoogleSignInDto): Promise<VerifiedIdentity> {
        const audience = this.config.get('authConfig.googleClientIds', { infer: true });
        if (!audience.length) throw AppException.unauthorized('Google sign-in is not configured');

        let payload: GoogleClaims;
        try {
            ({ payload } = await jwtVerify<GoogleClaims>(idToken, this.jwks, { issuer: GOOGLE_ISSUERS, audience, algorithms: ['RS256'] }));
        } catch {
            throw AppException.unauthorized('Invalid Google ID token');
        }

        if (!payload.sub || payload.email_verified !== true || typeof payload.email !== 'string') {
            throw AppException.unauthorized('Google account email is not verified');
        }

        return {
            provider: AuthProvider.GOOGLE,
            subject: payload.sub,
            email: payload.email.toLowerCase(),
            emailVerified: true,
            displayName: payload.name?.trim() || null,
        };
    }
}
