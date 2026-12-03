import { CACHE_MANAGER, type Cache } from '@nestjs/cache-manager';
import { Inject, Injectable, OnApplicationShutdown } from '@nestjs/common';

@Injectable()
export class CacheLifecycle implements OnApplicationShutdown {
    constructor(@Inject(CACHE_MANAGER) private readonly cacheManager: Cache) {}

    async onApplicationShutdown(): Promise<void> {
        await this.cacheManager.disconnect().catch(() => undefined);
    }
}
