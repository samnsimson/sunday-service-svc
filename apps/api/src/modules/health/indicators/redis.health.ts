import { CACHE_MANAGER, type Cache } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';
import { HealthIndicatorService } from '@nestjs/terminus';
import { CacheUtils } from '@app/core';

function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
    const timeout = new Promise<never>((_, reject) => setTimeout(() => reject(new Error(`timeout after ${timeoutMs}ms`)), timeoutMs).unref());
    return Promise.race([promise, timeout]);
}

@Injectable()
export class RedisHealthIndicator {
    constructor(
        private readonly healthIndicatorService: HealthIndicatorService,
        @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
    ) {}

    async isHealthy(key: string, timeoutMs = 1500) {
        const indicator = this.healthIndicatorService.check(key);
        try {
            const reply = await withTimeout(
                CacheUtils.redisClient(this.cacheManager).then((redis) => redis.ping()),
                timeoutMs,
            );
            return reply === 'PONG' ? indicator.up() : indicator.down({ message: `unexpected reply ${String(reply)}` });
        } catch (err) {
            return indicator.down({ message: err instanceof Error ? err.message : 'unreachable' });
        }
    }
}
