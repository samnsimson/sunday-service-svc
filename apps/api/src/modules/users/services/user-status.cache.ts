import { Injectable } from '@nestjs/common';
import type { Redis } from 'ioredis';
import { InjectRedis } from '@app/core';
import { UsersRepository } from '@app/database';

const TTL_SECONDS = 60;
const key = (userId: string) => `auth:user-active:${userId}`;

@Injectable()
export class UserStatusCache {
    constructor(
        @InjectRedis() private readonly redis: Redis,
        private readonly userRepo: UsersRepository,
    ) {}

    async isActive(userId: string): Promise<boolean> {
        const cached = await this.redis.get(key(userId)).catch(() => null);
        if (cached !== null) return cached === '1';

        const active = (await this.userRepo.findActiveById(userId)) !== null;
        await this.redis.set(key(userId), active ? '1' : '0', 'EX', TTL_SECONDS).catch(() => undefined);
        return active;
    }

    async markInactive(userId: string): Promise<void> {
        await this.redis.set(key(userId), '0', 'EX', TTL_SECONDS);
    }
}
