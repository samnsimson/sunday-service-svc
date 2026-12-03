import { CacheModule } from '@nestjs/cache-manager';
import { Logger, Module } from '@nestjs/common';
import { createKeyv } from '@keyv/redis';
import { AppConfigService } from '../config/app-config.service.js';
import { CacheLifecycle } from './providers/cache-lifecycle.provider.js';

@Module({
    imports: [
        CacheModule.registerAsync({
            isGlobal: true,
            inject: [AppConfigService],
            useFactory: (config: AppConfigService) => {
                const logger = new Logger('Cache');
                const store = createKeyv(config.get('redisConfig.url'));
                store.on('error', (err: Error) => logger.warn(`Cache store error: ${err.message}`));
                return { stores: [store] };
            },
        }),
    ],
    providers: [CacheLifecycle],
})
export class AppCacheModule {}
