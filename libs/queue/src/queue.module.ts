import { BullModule } from '@nestjs/bullmq';
import { type DynamicModule, Module } from '@nestjs/common';
import { AppConfigService } from '@app/core';
import { DEFAULT_JOB_OPTIONS } from './constants/default-job-options.constant.js';
import type { QueueRole } from './types/queue-role.type.js';
import { connectionFor } from './utils/connection-for.util.js';

@Module({})
export class QueueModule {
    static forRoot(role: QueueRole): DynamicModule {
        return {
            module: QueueModule,
            imports: [
                BullModule.forRootAsync({
                    inject: [AppConfigService],
                    useFactory: (config: AppConfigService) => ({
                        connection: connectionFor(role, config.get('redisConfig.url')),
                        defaultJobOptions: DEFAULT_JOB_OPTIONS,
                    }),
                }),
            ],
            exports: [BullModule],
        };
    }
}
