import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { CoreModule, observeOptionsFactory } from '@app/core';
import { DatabaseModule } from '@app/database';
import { QueueModule } from '@app/queue';
import { MailWorkerModule } from './mail/mail-worker.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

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
