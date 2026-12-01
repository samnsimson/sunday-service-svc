import { Module } from '@nestjs/common';
import { SermonQueueModule } from '@app/queue';
import { StorageModule } from '@app/storage';
import { UploadsController } from './controllers/uploads.controller.js';
import { UploadsService } from './services/uploads.service.js';

@Module({
    imports: [StorageModule, SermonQueueModule],
    controllers: [UploadsController],
    providers: [UploadsService],
})
export class UploadsModule {}
