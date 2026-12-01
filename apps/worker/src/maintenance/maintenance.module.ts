import { Module } from '@nestjs/common';
import { StorageModule } from '@app/storage';
import { CleanupScheduler } from './cleanup.scheduler.js';

@Module({
    imports: [StorageModule],
    providers: [CleanupScheduler],
})
export class MaintenanceModule {}
