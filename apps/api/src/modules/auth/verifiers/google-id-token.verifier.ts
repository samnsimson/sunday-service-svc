import { Inject, Injectable } from '@nestjs/common';
import { type JWTPayload, type JWTVerifyGetKey, jwtVerify } from 'jose';
import { AuthProvider } from '@app/contracts';
import { AppConfigService, AppException } from '@app/core';
import type { GoogleSignInDto } from '../dto/index.js';
import { GOOGLE_ISSUERS } from '../constants/google-issuers.constant.js';
import { GOOGLE_JWKS } from '../constants/google-jwks.constant.js';
import type { VerifiedIdentity } from '../types/verified-identity.type.js';

interface GoogleClaims extends JWTPayload {
    email?: string;
    email_verified?: boolean;
    name?: string;
}

@Injectable()
export class GoogleIdTokenVerifier {
    constructor(
        @Inject(GOOGLE_JWKS) private readonly jwks: JWTVerifyGetKey,
        private readonly configService: AppConfigService,
    ) {}

    async verify({ idToken }: GoogleSignInDto): Promise<VerifiedIdentity> {
        const payload = await this.verifyToken(idToken);
        if (!payload.sub || payload.email_verified !== true || typeof payload.email !== 'string') {
            throw AppException.unauthorized('Google account email is not verified');
        } else {
            return {
                provider: AuthProvider.GOOGLE,
                subject: payload.sub,
                email: payload.email.toLowerCase(),
                emailVerified: true,
                displayName: payload.name?.trim() || null,
            };
        }
    }

    private async verifyToken(idToken: string): Promise<GoogleClaims> {
        const audience = this.configService.get('authConfig.googleClientIds');
        if (!audience.length) throw AppException.unauthorized('Google sign-in is not configured');
        try {
            const { payload } = await jwtVerify<GoogleClaims>(idToken, this.jwks, { issuer: GOOGLE_ISSUERS, audience, algorithms: ['RS256'] });
            return payload;
        } catch {
            throw AppException.unauthorized('Invalid Google ID token');
        }
    }
}
