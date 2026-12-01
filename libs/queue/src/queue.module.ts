import { BullModule } from '@nestjs/bullmq';
import { type DynamicModule, Module } from '@nestjs/common';
import type { DefaultJobOptions, QueueOptions } from 'bullmq';
import { AppConfigService } from '@app/core';

export type QueueRole = 'producer' | 'worker';

const DEFAULT_JOB_OPTIONS: DefaultJobOptions = {
    attempts: 3,
    backoff: { type: 'exponential', delay: 5_000 },
    removeOnComplete: 1000,
    removeOnFail: { age: 7 * 24 * 3600 },
};

function connectionFor(role: QueueRole, url: string): QueueOptions['connection'] {
    // Producers serve HTTP requests: give up on a command after one reconnect attempt instead of waiting for Redis forever.
    return role === 'producer' ? { url, maxRetriesPerRequest: 1 } : { url };
}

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
