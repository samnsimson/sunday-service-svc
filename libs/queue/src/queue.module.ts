import { BullModule } from '@nestjs/bullmq';
import { type DynamicModule, Module } from '@nestjs/common';
import { AppConfigService } from '@app/core';
import { DEFAULT_JOB_OPTIONS } from './constants/queue.constant.js';
import type { QueueRole } from './types/queue-role.type.js';
import { QueueUtils } from './utils/queue.util.js';

@Module({})
export class QueueModule {
    static forRoot(role: QueueRole): DynamicModule {
        return {
            module: QueueModule,
            imports: [
                BullModule.forRootAsync({
                    inject: [AppConfigService],
                    useFactory: (config: AppConfigService) => ({
                        connection: QueueUtils.connectionFor(role, config.get('redisConfig.url')),
                        defaultJobOptions: DEFAULT_JOB_OPTIONS,
                    }),
                }),
            ],
            exports: [BullModule],
        };
    }
}
