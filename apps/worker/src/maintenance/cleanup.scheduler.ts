import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { AudioChunksRepository, SermonsRepository } from '@app/database';
import { chunksPrefix, StorageService } from '@app/storage';
import { ABANDONED_CHUNK_RETENTION_MS } from './constants/abandoned-chunk-retention-ms.constant.js';
import { ABANDONED_UPLOAD_IDLE_MS } from './constants/abandoned-upload-idle-ms.constant.js';

@Injectable()
export class CleanupScheduler {
    private readonly logger = new Logger(CleanupScheduler.name);

    constructor(
        private readonly sermonRepo: SermonsRepository,
        private readonly audioChunkRepo: AudioChunksRepository,
        private readonly storageService: StorageService,
    ) {}

    @Cron(CronExpression.EVERY_10_MINUTES)
    async failAbandonedUploads(): Promise<number> {
        const failed = await this.sermonRepo.failAbandonedUploads(new Date(Date.now() - ABANDONED_UPLOAD_IDLE_MS));
        if (failed) this.logger.log(`Marked ${failed} abandoned upload(s) as failed`);
        return failed;
    }

    @Cron(CronExpression.EVERY_HOUR)
    async purgeAbandonedChunks(): Promise<number> {
        const owners = await this.sermonRepo.findAbandonedChunkOwners(new Date(Date.now() - ABANDONED_CHUNK_RETENTION_MS));
        for (const { userId, sermonId } of owners) {
            await this.storageService.deletePrefix(chunksPrefix(userId, sermonId));
            await this.audioChunkRepo.deleteForSermon(sermonId);
        }
        if (owners.length) this.logger.log(`Deleted the chunks of ${owners.length} abandoned upload(s)`);
        return owners.length;
    }
}
