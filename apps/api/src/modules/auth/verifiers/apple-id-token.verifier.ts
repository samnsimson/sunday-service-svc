import { createHash } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { type JWTPayload, type JWTVerifyGetKey, jwtVerify } from 'jose';
import { AuthProvider } from '@app/contracts';
import { AppConfigService, AppException } from '@app/core';
import type { AppleFullNameDto, AppleSignInDto } from '../dto/index.js';
import { APPLE_ISSUER } from '../constants/apple-issuer.constant.js';
import { APPLE_JWKS } from '../constants/apple-jwks.constant.js';
import type { VerifiedIdentity } from '../types/verified-identity.type.js';

interface AppleClaims extends JWTPayload {
    email?: string;
    nonce?: string;
}

const invalidToken = () => AppException.unauthorized('Invalid Apple identity token');

function nonceMatches(payload: AppleClaims, rawNonce: string | undefined): boolean {
    return rawNonce === undefined || payload.nonce === createHash('sha256').update(rawNonce).digest('hex');
}

function displayNameFrom(fullName: AppleFullNameDto | undefined): string | null {
    const name = [fullName?.givenName, fullName?.familyName]
        .map((part) => part?.trim())
        .filter(Boolean)
        .join(' ');
    return name || null;
}

@Injectable()
export class AppleIdTokenVerifier {
    constructor(
        @Inject(APPLE_JWKS) private readonly jwks: JWTVerifyGetKey,
        private readonly configService: AppConfigService,
    ) {}

    async verify({ identityToken, rawNonce, fullName }: AppleSignInDto): Promise<VerifiedIdentity> {
        const payload = await this.verifyToken(identityToken);
        if (!payload.sub || !nonceMatches(payload, rawNonce)) throw invalidToken();
        const email = typeof payload.email === 'string' ? payload.email.toLowerCase() : null;
        return { provider: AuthProvider.APPLE, subject: payload.sub, email, emailVerified: email !== null, displayName: displayNameFrom(fullName) };
    }

    private async verifyToken(identityToken: string): Promise<AppleClaims> {
        const audience = this.configService.get('authConfig.appleBundleIds');
        if (!audience.length) throw AppException.unauthorized('Sign in with Apple is not configured');
        try {
            const { payload } = await jwtVerify<AppleClaims>(identityToken, this.jwks, { issuer: APPLE_ISSUER, audience, algorithms: ['RS256'] });
            return payload;
        } catch {
            throw invalidToken();
        }
    }
}
