import { CACHE_MANAGER, type Cache } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';
import { UsersRepository } from '@app/database';

const TTL_MS = 60_000;
const key = (userId: string) => `auth:user-active:${userId}`;

@Injectable()
export class UserStatusCache {
    constructor(
        @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
        private readonly userRepo: UsersRepository,
    ) {}

    async isActive(userId: string): Promise<boolean> {
        const cached = await this.cacheManager.get<boolean>(key(userId)).catch(() => undefined);
        if (cached !== undefined) return cached;
        const active = (await this.userRepo.findActiveById(userId)) !== null;
        await this.cacheManager.set(key(userId), active, TTL_MS).catch(() => undefined);
        return active;
    }

    async markInactive(userId: string): Promise<void> {
        await this.cacheManager.set(key(userId), false, TTL_MS);
    }
}
