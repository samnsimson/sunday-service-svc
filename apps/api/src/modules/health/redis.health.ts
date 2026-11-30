import { Injectable } from '@nestjs/common';
import { HealthIndicatorService } from '@nestjs/terminus';
import type { Redis } from 'ioredis';
import { InjectRedis } from '@app/core';

@Injectable()
export class RedisHealthIndicator {
    constructor(
        private readonly health: HealthIndicatorService,
        @InjectRedis() private readonly redis: Redis,
    ) {}

    async isHealthy(key: string, timeoutMs = 1500) {
        const indicator = this.health.check(key);
        try {
            const reply = await Promise.race([
                this.redis.ping(),
                new Promise<never>((_, reject) => setTimeout(() => reject(new Error(`timeout after ${timeoutMs}ms`)), timeoutMs).unref()),
            ]);
            return reply === 'PONG' ? indicator.up() : indicator.down({ message: `unexpected reply ${String(reply)}` });
        } catch (err) {
            return indicator.down({ message: err instanceof Error ? err.message : 'unreachable' });
        }
    }
}
