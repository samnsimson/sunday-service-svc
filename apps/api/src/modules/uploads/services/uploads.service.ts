import { HttpStatus, Injectable } from '@nestjs/common';
import { ErrorCode, SermonStatus } from '@app/contracts';
import { AppException } from '@app/core';
import {
    type AudioChunkEntity,
    AudioChunksRepository,
    type SermonEntity,
    SermonsRepository,
    type TransactionalAdapterTypeOrm,
    TransactionHost,
} from '@app/database';
import { SermonQueue } from '@app/queue';
import { StorageService, StorageUtils } from '@app/storage';
import { CommonUtils } from '../../../common/utils/common.util.js';
import type { SermonRefDto } from '../../sermons/dto/sermon/sermon-ref.dto.js';
import type { ChunkDto } from '../dto/chunk.dto.js';
import type { FinishRecordingDto } from '../dto/finish-recording.dto.js';
import type { PresignChunkDto } from '../dto/presign-chunk.dto.js';
import type { PresignedChunkDto } from '../dto/presigned-chunk.dto.js';

const uploadIncomplete = (message: string, details?: unknown) => new AppException(ErrorCode.UPLOAD_INCOMPLETE, message, HttpStatus.CONFLICT, details);
const toChunk = (chunk: AudioChunkEntity): ChunkDto => ({
    index: chunk.index,
    sizeBytes: chunk.sizeBytes,
    uploadedAt: chunk.uploadedAt?.toISOString() ?? null,
});

@Injectable()
export class UploadsService {
    constructor(
        private readonly sermonRepo: SermonsRepository,
        private readonly audioChunkRepo: AudioChunksRepository,
        private readonly storageService: StorageService,
        private readonly sermonQueue: SermonQueue,
        private readonly txHost: TransactionHost<TransactionalAdapterTypeOrm>,
    ) {}

    async presign(userId: string, sermonId: string, dto: PresignChunkDto): Promise<PresignedChunkDto> {
        await this.requireRecording(userId, sermonId);
        const storageKey = StorageUtils.chunkKey(userId, sermonId, dto.index);
        await this.audioChunkRepo.upsertPending(userId, sermonId, { index: dto.index, storageKey, contentType: dto.contentType, sizeBytes: dto.sizeBytes });
        const { url, headers, expiresAt } = await this.storageService.presignPut(storageKey, { contentType: dto.contentType, contentLength: dto.sizeBytes });
        return { uploadUrl: url, method: 'PUT', headers, expiresAt: expiresAt.toISOString() };
    }

    async complete(userId: string, sermonId: string, index: number): Promise<ChunkDto> {
        const sermon = await this.requireSermon(userId, sermonId);
        const chunk = await this.audioChunkRepo.findByIndex(userId, sermonId, index);
        if (!chunk) throw AppException.notFound('Chunk not found');
        if (chunk.uploadedAt) return toChunk(chunk);
        if (sermon.status !== SermonStatus.RECORDING) throw AppException.conflict('This recording is already finished');
        const stored = await this.storageService.head(chunk.storageKey);
        if (!stored) throw uploadIncomplete(`Chunk ${index} hasn't been uploaded yet`);
        if (stored.size !== chunk.sizeBytes || stored.contentType !== chunk.contentType) {
            throw uploadIncomplete(`Chunk ${index} doesn't match what was announced (${chunk.sizeBytes} bytes, ${chunk.contentType})`);
        }
        const uploadedAt = new Date();
        await this.audioChunkRepo.markUploaded(userId, chunk.id, uploadedAt);
        return { index: chunk.index, sizeBytes: chunk.sizeBytes, uploadedAt: uploadedAt.toISOString() };
    }

    async finish(userId: string, sermonId: string, dto: FinishRecordingDto): Promise<SermonRefDto> {
        const sermon = await this.requireSermon(userId, sermonId);
        if (sermon.status === SermonStatus.RECORDING) {
            const late = dto.marks.findIndex((mark) => mark.atMs > dto.durationMs);
            if (late >= 0) throw CommonUtils.invalidField(`marks.${late}.atMs`, 'marks must fall within durationMs');
            await this.txHost.withTransaction(async () => {
                const missing = this.missingChunks(await this.audioChunkRepo.listForSermon(userId, sermonId));
                if (missing.length) throw uploadIncomplete('Some chunks are missing or unconfirmed', { missing });
                await this.sermonRepo.replaceMarks(
                    userId,
                    sermonId,
                    dto.marks.map((mark) => ({ atMs: mark.atMs, note: mark.note ?? null })),
                );
                await this.sermonRepo.beginProcessing(userId, sermonId, dto.durationMs);
            });
        } else if (sermon.status !== SermonStatus.UPLOADING) {
            return { id: sermon.id, status: sermon.status };
        }
        await this.sermonQueue.enqueueProcessing(sermonId, sermon.processingAttempts);
        return { id: sermon.id, status: SermonStatus.UPLOADING };
    }

    private missingChunks(chunks: AudioChunkEntity[]): number[] {
        const uploaded = new Set(chunks.filter((chunk) => chunk.uploadedAt).map((chunk) => chunk.index));
        const last = Math.max(0, ...chunks.map((chunk) => chunk.index));
        return Array.from({ length: last + 1 }, (_, index) => index).filter((index) => !uploaded.has(index));
    }

    private async requireSermon(userId: string, sermonId: string): Promise<SermonEntity> {
        const sermon = await this.sermonRepo.findOwnedById(userId, sermonId);
        if (!sermon) throw AppException.notFound('Sermon not found');
        return sermon;
    }

    private async requireRecording(userId: string, sermonId: string): Promise<SermonEntity> {
        const sermon = await this.requireSermon(userId, sermonId);
        if (sermon.status !== SermonStatus.RECORDING) throw AppException.conflict('This recording is already finished');
        return sermon;
    }
}
