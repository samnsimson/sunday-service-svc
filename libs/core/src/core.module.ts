import { randomUUID } from 'node:crypto';
import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ClsModule } from 'nestjs-cls';
import { AppCacheModule } from './cache/app-cache.module.js';
import { AppConfigService } from './config/app-config.service.js';
import { CONFIGS } from './config/constants/config.constant.js';
import type { RequestWithId } from './http/types/request-with-id.type.js';
import { RedisModule } from './redis/redis.module.js';

@Global()
@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env', load: CONFIGS }),
        ClsModule.forRoot({
            global: true,
            middleware: {
                mount: true,
                generateId: true,
                idGenerator: (req: RequestWithId) => req.id ?? randomUUID(),
            },
        }),
        RedisModule,
        AppCacheModule,
    ],
    providers: [{ provide: AppConfigService, useExisting: ConfigService }],
    exports: [AppConfigService, RedisModule],
})
export class CoreModule {}
