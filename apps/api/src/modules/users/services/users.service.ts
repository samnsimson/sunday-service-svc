import { Injectable } from '@nestjs/common';
import { AppException } from '@app/core';
import { AuthIdentitiesRepository, RefreshTokensRepository, type TransactionalAdapterTypeOrm, TransactionHost, UsersRepository } from '@app/database';
import { UpdateMeDto } from '../dto/update-me.dto.js';
import { UserDto } from '../dto/user.dto.js';
import { toUser } from '../mappers/user.mapper.js';
import { UserStatusCache } from './user-status.cache.js';

@Injectable()
export class UsersService {
    constructor(
        private readonly userRepo: UsersRepository,
        private readonly authIdentityRepo: AuthIdentitiesRepository,
        private readonly refreshTokenRepo: RefreshTokensRepository,
        private readonly userStatus: UserStatusCache,
        private readonly txHost: TransactionHost<TransactionalAdapterTypeOrm>,
    ) {}

    async getMe(userId: string): Promise<UserDto> {
        const user = await this.userRepo.findActiveById(userId);
        if (!user) throw AppException.notFound('Account not found');
        return toUser(user);
    }

    async updateMe(userId: string, patch: UpdateMeDto): Promise<UserDto> {
        const changes = Object.fromEntries(Object.entries(patch).filter(([, value]) => value !== undefined));
        const user = await this.userRepo.updateProfile(userId, changes);
        if (!user) throw AppException.notFound('Account not found');
        return toUser(user);
    }

    // SPEC-GAP: Apple token revocation (`/auth/revoke`) needs the Sign in with Apple private key.
    async deleteMe(userId: string): Promise<void> {
        const deleted = await this.txHost.withTransaction(async () => {
            const found = await this.userRepo.softDelete(userId);
            if (found) {
                await this.authIdentityRepo.softDeleteAllForUser(userId);
                await this.refreshTokenRepo.revokeAllForUser(userId, 'account_deleted');
            }
            return found;
        });
        if (!deleted) throw AppException.notFound('Account not found');
        await this.userStatus.markInactive(userId);
    }
}
