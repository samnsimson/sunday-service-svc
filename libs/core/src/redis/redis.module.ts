import { Global, Inject, Injectable, Logger, Module, OnApplicationShutdown } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';
import type { AppConfig } from '../config/index.js';

export const REDIS_CLIENT = Symbol('REDIS_CLIENT');

/** Inject the shared ioredis client: `@InjectRedis() private readonly redis: Redis`. */
export const InjectRedis = () => Inject(REDIS_CLIENT);

@Injectable()
class RedisLifecycle implements OnApplicationShutdown {
    constructor(@InjectRedis() private readonly redis: Redis) {}

    async onApplicationShutdown(): Promise<void> {
        await this.redis.quit().catch(() => this.redis.disconnect());
    }
}

// SPEC-GAP: the spec doesn't say where the shared Redis client lives. It sits in libs/core so
// health, throttler storage, the JWT user cache and SSE pub/sub can all share one connection.
@Global()
@Module({
    providers: [
        {
            provide: REDIS_CLIENT,
            inject: [ConfigService],
            useFactory: (config: ConfigService<AppConfig, true>) => {
                const logger = new Logger('Redis');
                const client = new Redis(config.get('redisConfig.url', { infer: true }), { lazyConnect: false, maxRetriesPerRequest: 3 });
                client.on('error', (err: Error) => logger.warn(`Redis error: ${err.message}`));
                return client;
            },
        },
        RedisLifecycle,
    ],
    exports: [REDIS_CLIENT],
})
export class RedisModule {}
