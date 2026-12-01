import { Module } from '@nestjs/common';
import { CoreModule, observeOptionsFactory } from '@app/core';
import { DatabaseModule } from '@app/database';
import { QueueModule } from '@app/queue';
import { MailWorkerModule } from './mail/mail-worker.module.js';
import { ObserveModule } from './observe/observe.module.js';

@Module({
    imports: [
        CoreModule,
        ObserveModule.forRootAsync(observeOptionsFactory('sunday-service-worker')),
        DatabaseModule,
        QueueModule.forRoot('worker'),
        MailWorkerModule,
    ],
})
export class WorkerModule {}
