import { CacheModule } from '@nestjs/cache-manager';
import { Logger, Module } from '@nestjs/common';
import { createKeyv } from '@keyv/redis';
import { REDIS_CLIENT } from '../redis/constants/redis.constant.js';
import type { RedisClient } from '../redis/types/redis-client.type.js';

@Module({
    imports: [
        CacheModule.registerAsync({
            isGlobal: true,
            inject: [REDIS_CLIENT],
            useFactory: (redis: RedisClient) => {
                const logger = new Logger('Cache');
                const store = createKeyv(redis);
                store.on('error', (err: Error) => logger.warn(`Cache store error: ${err.message}`));
                return { stores: [store] };
            },
        }),
    ],
})
export class AppCacheModule {}
