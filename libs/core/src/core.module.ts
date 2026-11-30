import { randomUUID } from 'node:crypto';
import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ClsModule } from 'nestjs-cls';
import { CONFIGS } from './config/index.js';
import type { RequestWithId } from './http/request-id.middleware.js';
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
    ],
    exports: [RedisModule],
})
export class CoreModule {}
