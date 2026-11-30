import { Injectable } from '@nestjs/common';
import { TransactionHost } from '@nestjs-cls/transactional';
import type { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';
import { IsNull } from 'typeorm';
import type { Translation } from '@app/contracts';
import { UserEntity } from '../entities/user.entity.js';
import { BaseRepository } from './base.repository.js';

export interface NewUser {
    email: string | null;
    emailVerifiedAt: Date | null;
    displayName: string | null;
    passwordHash?: string | null;
}

export type UserProfilePatch = Partial<{
    displayName: string | null;
    church: string | null;
    defaultPreacher: string | null;
    translation: Translation;
    deleteAudioAfterReady: boolean;
}>;

@Injectable()
export class UsersRepository extends BaseRepository<UserEntity> {
    constructor(txHost: TransactionHost<TransactionalAdapterTypeOrm>) {
        super(txHost, UserEntity);
    }

    findActiveById(userId: string): Promise<UserEntity | null> {
        return this.repo.findOneBy({ id: userId });
    }

    findActiveByEmail(email: string): Promise<UserEntity | null> {
        return this.repo.findOneBy({ email });
    }

    async findWithPasswordHashByEmail(email: string): Promise<(UserEntity & { passwordHash: string | null }) | null> {
        const user = await this.repo.createQueryBuilder('user').addSelect('user.passwordHash').where('user.email = :email', { email }).getOne();
        return user ? Object.assign(user, { passwordHash: user.passwordHash ?? null }) : null;
    }

    async setPasswordHash(userId: string, passwordHash: string | null): Promise<void> {
        await this.repo.update({ id: userId }, { passwordHash });
    }

    create(user: NewUser): Promise<UserEntity> {
        return this.repo.save(this.repo.create(user));
    }

    async updateProfile(userId: string, patch: UserProfilePatch): Promise<UserEntity | null> {
        if (Object.keys(patch).length) {
            await this.repo.update({ id: userId }, patch);
        }
        return this.findActiveById(userId);
    }

    async markEmailVerified(userId: string, at = new Date()): Promise<void> {
        await this.repo.update({ id: userId, emailVerifiedAt: IsNull() }, { emailVerifiedAt: at });
    }

    async setDisplayNameIfEmpty(userId: string, displayName: string): Promise<void> {
        await this.repo.createQueryBuilder().update().set({ displayName }).where('id = :userId AND display_name IS NULL', { userId }).execute();
    }

    async softDelete(userId: string): Promise<boolean> {
        const result = await this.repo.softDelete({ id: userId });
        return (result.affected ?? 0) > 0;
    }
}
