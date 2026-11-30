import { createHash } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { type JWTPayload, type JWTVerifyGetKey, jwtVerify } from 'jose';
import { AuthProvider } from '@app/contracts';
import { type AppConfig, AppException } from '@app/core';
import type { AppleSignInDto } from '../dto/index.js';
import type { VerifiedIdentity } from '../types/auth.types.js';
import { APPLE_ISSUER, APPLE_JWKS } from './jwks.providers.js';

interface AppleClaims extends JWTPayload {
    email?: string;
    nonce?: string;
}

@Injectable()
export class AppleIdTokenVerifier {
    constructor(
        @Inject(APPLE_JWKS) private readonly jwks: JWTVerifyGetKey,
        private readonly config: ConfigService<AppConfig, true>,
    ) {}

    async verify({ identityToken, rawNonce, fullName }: AppleSignInDto): Promise<VerifiedIdentity> {
        const audience = this.config.get('authConfig.appleBundleIds', { infer: true });
        if (!audience.length) throw AppException.unauthorized('Sign in with Apple is not configured');

        let payload: AppleClaims;
        try {
            ({ payload } = await jwtVerify<AppleClaims>(identityToken, this.jwks, { issuer: APPLE_ISSUER, audience, algorithms: ['RS256'] }));
        } catch {
            throw AppException.unauthorized('Invalid Apple identity token');
        }

        if (rawNonce !== undefined) {
            const expected = createHash('sha256').update(rawNonce).digest('hex');
            if (payload.nonce !== expected) throw AppException.unauthorized('Invalid Apple identity token');
        }
        if (!payload.sub) throw AppException.unauthorized('Invalid Apple identity token');

        const name = [fullName?.givenName, fullName?.familyName]
            .map((part) => part?.trim())
            .filter(Boolean)
            .join(' ');

        const email = typeof payload.email === 'string' ? payload.email.toLowerCase() : null;
        return { provider: AuthProvider.APPLE, subject: payload.sub, email, emailVerified: email !== null, displayName: name || null };
    }
}
