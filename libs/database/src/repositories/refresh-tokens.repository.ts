import { Injectable } from '@nestjs/common';
import { TransactionHost } from '@nestjs-cls/transactional';
import type { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';
import { IsNull } from 'typeorm';
import { RefreshTokenEntity, type RefreshTokenRevokeReason } from '../entities/refresh-token.entity.js';
import { BaseRepository } from './base.repository.js';

export interface NewRefreshToken {
    userId: string;
    familyId: string;
    tokenHash: string;
    expiresAt: Date;
    userAgent: string | null;
    ip: string | null;
}

@Injectable()
export class RefreshTokensRepository extends BaseRepository<RefreshTokenEntity> {
    constructor(txHost: TransactionHost<TransactionalAdapterTypeOrm>) {
        super(txHost, RefreshTokenEntity);
    }

    create(token: NewRefreshToken): Promise<RefreshTokenEntity> {
        return this.repo.save(this.repo.create(token));
    }

    findByHashForUpdate(tokenHash: string): Promise<RefreshTokenEntity | null> {
        return this.repo.findOne({ where: { tokenHash }, lock: { mode: 'pessimistic_write' } });
    }

    findOwnedByHash(userId: string, tokenHash: string): Promise<RefreshTokenEntity | null> {
        return this.repo.findOneBy({ userId, tokenHash });
    }

    async markRotated(userId: string, id: string, replacedById: string): Promise<void> {
        const now = new Date();
        await this.repo.update({ id, userId }, { revokedAt: now, revokedReason: 'rotated', replacedById, lastUsedAt: now });
    }

    async revoke(userId: string, id: string, reason: RefreshTokenRevokeReason): Promise<void> {
        await this.repo.update({ id, userId, revokedAt: IsNull() }, { revokedAt: new Date(), revokedReason: reason });
    }

    async revokeFamily(userId: string, familyId: string, reason: RefreshTokenRevokeReason): Promise<number> {
        const result = await this.repo.update({ userId, familyId, revokedAt: IsNull() }, { revokedAt: new Date(), revokedReason: reason });
        return result.affected ?? 0;
    }

    async revokeAllForUser(userId: string, reason: RefreshTokenRevokeReason): Promise<number> {
        const result = await this.repo.update({ userId, revokedAt: IsNull() }, { revokedAt: new Date(), revokedReason: reason });
        return result.affected ?? 0;
    }
}
