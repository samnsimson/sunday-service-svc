import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { addDays, addSeconds, isPast } from 'date-fns';
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ErrorCode } from '@app/contracts';
import { AppConfigService, AppException } from '@app/core';
import {
    type RefreshTokenEntity,
    RefreshTokensRepository,
    type TransactionalAdapterTypeOrm,
    TransactionHost,
    type UserEntity,
    UsersRepository,
} from '@app/database';
import type { ClientContext } from '../types/auth.types.js';

export interface IssuedAccessToken {
    token: string;
    expiresAt: Date;
}

export interface IssuedTokens {
    accessToken: string;
    accessTokenExpiresAt: Date;
    refreshToken: string;
}

type RotationOutcome = { kind: 'rotated'; user: UserEntity; refreshToken: string } | { kind: 'reused' } | { kind: 'invalid' };

export function hashRefreshToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
}

@Injectable()
export class TokenService {
    constructor(
        private readonly jwtService: JwtService,
        private readonly configService: AppConfigService,
        private readonly refreshTokenRepo: RefreshTokensRepository,
        private readonly userRepo: UsersRepository,
        private readonly txHost: TransactionHost<TransactionalAdapterTypeOrm>,
    ) {}

    private get auth() {
        return this.configService.get('authConfig');
    }

    async signAccessToken(userId: string): Promise<IssuedAccessToken> {
        const { accessTtlSeconds, issuer, audience } = this.auth;
        const token = await this.jwtService.signAsync(
            { typ: 'access' },
            { subject: userId, jwtid: randomUUID(), expiresIn: accessTtlSeconds, issuer, audience, algorithm: 'HS256' },
        );
        return { token, expiresAt: addSeconds(new Date(), accessTtlSeconds) };
    }

    async issueForNewSession(userId: string, client: ClientContext): Promise<IssuedTokens> {
        const refreshToken = await this.createRefreshToken(userId, randomUUID(), client);
        return this.withAccessToken(userId, refreshToken.raw);
    }

    async rotate(presented: string, client: ClientContext): Promise<{ user: UserEntity; tokens: IssuedTokens }> {
        const outcome = await this.txHost.withTransaction(() => this.rotateInTransaction(presented, client));
        // Thrown outside the transaction, so a family revocation is committed.
        if (outcome.kind === 'reused') {
            throw AppException.unauthorized('Refresh token was already used; please sign in again', ErrorCode.REFRESH_TOKEN_REUSED);
        }
        if (outcome.kind === 'invalid') {
            throw AppException.unauthorized('Refresh token is invalid or expired', ErrorCode.REFRESH_TOKEN_INVALID);
        }
        return { user: outcome.user, tokens: await this.withAccessToken(outcome.user.id, outcome.refreshToken) };
    }

    async revokePresented(userId: string, presented: string): Promise<void> {
        const token = await this.refreshTokenRepo.findOwnedByHash(userId, hashRefreshToken(presented));
        if (token) {
            await this.refreshTokenRepo.revokeFamily(userId, token.familyId, 'logout');
        }
    }

    revokeAll(userId: string, reason: 'logout_all' | 'account_deleted' | 'password_reset' = 'logout_all'): Promise<number> {
        return this.refreshTokenRepo.revokeAllForUser(userId, reason);
    }

    private async rotateInTransaction(presented: string, client: ClientContext): Promise<RotationOutcome> {
        const current = await this.refreshTokenRepo.findByHashForUpdate(hashRefreshToken(presented));
        if (!current) return { kind: 'invalid' };
        if (current.revokedAt) return this.handleReuse(current);
        if (isPast(current.expiresAt)) return { kind: 'invalid' };

        const user = await this.userRepo.findActiveById(current.userId);
        if (!user) return { kind: 'invalid' };
        return { kind: 'rotated', user, refreshToken: await this.replace(current, client) };
    }

    private async handleReuse({ userId, familyId }: RefreshTokenEntity): Promise<RotationOutcome> {
        await this.refreshTokenRepo.revokeFamily(userId, familyId, 'reuse_detected');
        return { kind: 'reused' };
    }

    private async replace(current: RefreshTokenEntity, client: ClientContext): Promise<string> {
        const next = await this.createRefreshToken(current.userId, current.familyId, client);
        await this.refreshTokenRepo.markRotated(current.userId, current.id, next.id);
        return next.raw;
    }

    private async createRefreshToken(userId: string, familyId: string, client: ClientContext): Promise<{ id: string; raw: string }> {
        const raw = randomBytes(32).toString('base64url');
        const expiresAt = addDays(new Date(), this.auth.refreshTtlDays);
        const row = await this.refreshTokenRepo.create({
            userId,
            familyId,
            tokenHash: hashRefreshToken(raw),
            expiresAt,
            userAgent: client.userAgent,
            ip: client.ip,
        });
        return { id: row.id, raw };
    }

    private async withAccessToken(userId: string, refreshToken: string): Promise<IssuedTokens> {
        const access = await this.signAccessToken(userId);
        return { accessToken: access.token, accessTokenExpiresAt: access.expiresAt, refreshToken };
    }
}
