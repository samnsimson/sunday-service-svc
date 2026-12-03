import { Global, Injectable, Logger, Module, OnApplicationShutdown } from '@nestjs/common';
import { createClient } from '@redis/client';
import { AppConfigService } from '../config/app-config.service.js';
import { REDIS_CLIENT } from './constants/redis.constant.js';
import { InjectRedis } from './decorators/inject-redis.decorator.js';
import type { RedisClient } from './types/redis-client.type.js';

@Injectable()
class RedisLifecycle implements OnApplicationShutdown {
    constructor(@InjectRedis() private readonly redis: RedisClient) {}

    async onApplicationShutdown(): Promise<void> {
        if (this.redis.isOpen) await this.redis.close().catch(() => this.redis.destroy());
    }
}

// SPEC-GAP: the spec doesn't say where the shared Redis client lives. It sits in libs/core so
@Global()
@Module({
    providers: [
        {
            provide: REDIS_CLIENT,
            inject: [AppConfigService],
            useFactory: (config: AppConfigService): RedisClient => {
                const logger = new Logger('Redis');
                const client: RedisClient = createClient({ url: config.get('redisConfig.url') });
                client.on('error', (err: Error) => logger.warn(`Redis error: ${err.message}`));
                client.connect().catch((err: Error) => logger.warn(`Redis connect failed: ${err.message}`));
                return client;
            },
        },
        RedisLifecycle,
    ],
    exports: [REDIS_CLIENT],
})
export class RedisModule {}
