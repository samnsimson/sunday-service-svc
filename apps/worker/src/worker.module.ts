import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { CoreModule, observeOptionsFactory } from '@app/core';
import { DatabaseModule } from '@app/database';
import { QueueModule } from '@app/queue';
import { MailWorkerModule } from './mail/mail-worker.module.js';
import { MaintenanceModule } from './maintenance/maintenance.module.js';
import { ObserveModule } from './observe/observe.module.js';

@Module({
    imports: [
        CoreModule,
        ObserveModule.forRootAsync(observeOptionsFactory('sunday-service-worker')),
        DatabaseModule,
        QueueModule.forRoot('worker'),
        ScheduleModule.forRoot(),
        MailWorkerModule,
        MaintenanceModule,
    ],
})
export class WorkerModule {}
