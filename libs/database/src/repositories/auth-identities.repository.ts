import { Injectable } from '@nestjs/common';
import { TransactionHost } from '@nestjs-cls/transactional';
import type { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';
import type { AuthProvider } from '@app/contracts';
import { AuthIdentityEntity } from '../entities/auth-identity.entity.js';
import { BaseRepository } from './base.repository.js';

@Injectable()
export class AuthIdentitiesRepository extends BaseRepository<AuthIdentityEntity> {
    constructor(txHost: TransactionHost<TransactionalAdapterTypeOrm>) {
        super(txHost, AuthIdentityEntity);
    }

    findActive(provider: AuthProvider, providerSubject: string): Promise<AuthIdentityEntity | null> {
        return this.repo.findOneBy({ provider, providerSubject });
    }

    create(userId: string, identity: { provider: AuthProvider; providerSubject: string; email: string | null }): Promise<AuthIdentityEntity> {
        return this.repo.save(this.repo.create({ userId, ...identity, lastUsedAt: new Date() }));
    }

    async touch(userId: string, id: string): Promise<void> {
        await this.repo.update({ id, userId }, { lastUsedAt: new Date() });
    }

    async softDeleteAllForUser(userId: string): Promise<void> {
        await this.repo.softDelete({ userId });
    }
}
