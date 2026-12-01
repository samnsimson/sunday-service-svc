import { Global, Injectable, Logger, Module, OnApplicationShutdown } from '@nestjs/common';
import { Redis } from 'ioredis';
import { AppConfigService } from '../config/app-config.service.js';
import { REDIS_CLIENT } from './constants/redis-client.constant.js';
import { InjectRedis } from './decorators/inject-redis.decorator.js';

@Injectable()
class RedisLifecycle implements OnApplicationShutdown {
    constructor(@InjectRedis() private readonly redis: Redis) {}

    async onApplicationShutdown(): Promise<void> {
        await this.redis.quit().catch(() => this.redis.disconnect());
    }
}

// SPEC-GAP: the spec doesn't say where the shared Redis client lives. It sits in libs/core so
@Global()
@Module({
    providers: [
        {
            provide: REDIS_CLIENT,
            inject: [AppConfigService],
            useFactory: (config: AppConfigService) => {
                const logger = new Logger('Redis');
                const client = new Redis(config.get('redisConfig.url'), { lazyConnect: false, maxRetriesPerRequest: 3 });
                client.on('error', (err: Error) => logger.warn(`Redis error: ${err.message}`));
                return client;
            },
        },
        RedisLifecycle,
    ],
    exports: [REDIS_CLIENT],
})
export class RedisModule {}
