import { randomUUID } from 'node:crypto';
import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ClsModule } from 'nestjs-cls';
import { CONFIGS } from './config/index.js';
import type { RequestWithId } from './http/request-id.middleware.js';
import { RedisModule } from './redis/redis.module.js';

/**
 * Config (each domain validated on boot), the CLS store and the shared Redis client.
 * Import once per app.
 */
@Global()
@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            // The npm scripts pass `--env-file .env`; this keeps it working when started another way.
            envFilePath: '.env',
            load: CONFIGS,
        }),
        // One CLS context per HTTP request, keyed by the request id (`cls.getId()`).
        // The worker has no middleware: `@Transactional()` opens a context when there is none.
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
