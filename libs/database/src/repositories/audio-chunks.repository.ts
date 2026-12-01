import { Injectable } from '@nestjs/common';
import { TransactionHost } from '@nestjs-cls/transactional';
import type { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';
import { AudioChunkEntity } from '../entities/audio-chunk.entity.js';
import type { PendingChunk } from '../types/pending-chunk.type.js';
import { BaseRepository } from './base.repository.js';

const OWNED_SERMONS = 'SELECT id FROM sermons WHERE user_id = :userId AND deleted_at IS NULL';

@Injectable()
export class AudioChunksRepository extends BaseRepository<AudioChunkEntity> {
    constructor(txHost: TransactionHost<TransactionalAdapterTypeOrm>) {
        super(txHost, AudioChunkEntity);
    }

    async upsertPending(userId: string, sermonId: string, chunk: PendingChunk): Promise<AudioChunkEntity | null> {
        await this.txHost.tx.query(
            `INSERT INTO audio_chunks (sermon_id, index, storage_key, content_type, size_bytes)
             SELECT s.id, $3, $4, $5, $6 FROM sermons s WHERE s.id = $1 AND s.user_id = $2 AND s.deleted_at IS NULL
             ON CONFLICT (sermon_id, index) DO UPDATE
             SET storage_key = EXCLUDED.storage_key, content_type = EXCLUDED.content_type, size_bytes = EXCLUDED.size_bytes,
                 uploaded_at = NULL, updated_at = now()`,
            [sermonId, userId, chunk.index, chunk.storageKey, chunk.contentType, chunk.sizeBytes],
        );
        return this.findByIndex(userId, sermonId, chunk.index);
    }

    findByIndex(userId: string, sermonId: string, index: number): Promise<AudioChunkEntity | null> {
        return this.repo
            .createQueryBuilder('c')
            .where(`c.sermon_id = :sermonId AND c.index = :index AND c.sermon_id IN (${OWNED_SERMONS})`, { sermonId, index, userId })
            .getOne();
    }

    listForSermon(userId: string, sermonId: string): Promise<AudioChunkEntity[]> {
        return this.repo
            .createQueryBuilder('c')
            .where(`c.sermon_id = :sermonId AND c.sermon_id IN (${OWNED_SERMONS})`, { sermonId, userId })
            .orderBy('c.index', 'ASC')
            .getMany();
    }

    async markUploaded(userId: string, chunkId: string, at = new Date()): Promise<void> {
        await this.repo
            .createQueryBuilder()
            .update()
            .set({ uploadedAt: at })
            .where(`id = :chunkId AND sermon_id IN (${OWNED_SERMONS})`, { chunkId, userId })
            .execute();
    }

    async deleteForSermon(sermonId: string): Promise<void> {
        await this.repo.delete({ sermonId });
    }
}
