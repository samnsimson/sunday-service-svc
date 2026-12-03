import KeyvRedis from '@keyv/redis';
import type { Cache } from '@nestjs/cache-manager';
import type { RedisClient } from '../types/redis-client.type.js';

export class CacheUtils {
    static async redisClient(cacheManager: Cache): Promise<RedisClient> {
        const store: unknown = cacheManager.stores[0]?.store;
        if (!(store instanceof KeyvRedis)) throw new Error('Cache is not backed by a Redis store');
        return (await store.getClient()) as RedisClient;
    }
}
