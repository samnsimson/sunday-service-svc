import { BullModule } from '@nestjs/bullmq';
import { type DynamicModule, Module } from '@nestjs/common';
import { AppConfigService } from '@app/core';

@Module({})
export class QueueModule {
    static forRoot(): DynamicModule {
        return {
            module: QueueModule,
            imports: [
                BullModule.forRootAsync({
                    inject: [AppConfigService],
                    useFactory: (config: AppConfigService) => ({
                        connection: { url: config.get('redisConfig.url'), maxRetriesPerRequest: null },
                        defaultJobOptions: {
                            attempts: 3,
                            backoff: { type: 'exponential', delay: 5_000 },
                            removeOnComplete: 1000,
                            removeOnFail: { age: 7 * 24 * 3600 },
                        },
                    }),
                }),
            ],
            exports: [BullModule],
        };
    }
}
