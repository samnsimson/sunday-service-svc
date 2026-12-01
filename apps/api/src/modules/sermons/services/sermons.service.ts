import { Injectable, Logger } from '@nestjs/common';
import { PAGE_LIMIT_DEFAULT, SermonStatus } from '@app/contracts';
import { AppException } from '@app/core';
import { SermonsRepository, type SermonDetailsPatch, type TransactionalAdapterTypeOrm, TransactionHost, UsersRepository } from '@app/database';
import { sermonPrefix, StorageService } from '@app/storage';
import type { LibraryPageDto } from '../dto/library/library-page.dto.js';
import type { LibraryQueryDto } from '../dto/library/library-query.dto.js';
import type { AudioUrlDto } from '../dto/sermon/audio-url.dto.js';
import type { CreateSermonDto } from '../dto/sermon/create-sermon.dto.js';
import type { SermonRefDto } from '../dto/sermon/sermon-ref.dto.js';
import type { SermonStatusDto } from '../dto/sermon/sermon-status.dto.js';
import type { SermonDto } from '../dto/sermon/sermon.dto.js';
import type { SummaryDto } from '../dto/sermon/summary.dto.js';
import type { TranscriptDto } from '../dto/sermon/transcript.dto.js';
import type { UpdateSermonDto } from '../dto/sermon/update-sermon.dto.js';
import { LibraryFilter } from '../enums/library-filter.enum.js';
import { SermonMapper } from '../mappers/sermon.mapper.js';
import { decodeLibraryCursor } from '../utils/decode-library-cursor.util.js';
import { encodeLibraryCursor } from '../utils/encode-library-cursor.util.js';
import { invalidField } from '../../../common/utils/invalid-field.util.js';
import { sermonNotFound } from '../utils/sermon-not-found.util.js';

const SEARCHABLE_DETAILS: (keyof SermonDetailsPatch)[] = ['title', 'preacher', 'church', 'series'];

@Injectable()
export class SermonsService {
    private readonly logger = new Logger(SermonsService.name);

    constructor(
        private readonly sermonRepo: SermonsRepository,
        private readonly userRepo: UsersRepository,
        private readonly storageService: StorageService,
        private readonly txHost: TransactionHost<TransactionalAdapterTypeOrm>,
        private readonly sermonMapper: SermonMapper,
    ) {}

    // SPEC-GAP: new sermons start with the user's church and default preacher from their profile.
    async create(userId: string, dto: CreateSermonDto): Promise<SermonRefDto> {
        const user = await this.userRepo.findActiveById(userId);
        const sermon = await this.sermonRepo.createForRecording(userId, {
            clientId: dto.clientId,
            recordedAt: new Date(dto.recordedAt),
            preacher: user?.defaultPreacher ?? null,
            church: user?.church ?? null,
        });
        if (!sermon || sermon.deletedAt) throw AppException.conflict('This recording was already deleted');
        return { id: sermon.id, status: sermon.status };
    }

    async status(userId: string, sermonId: string): Promise<SermonStatusDto> {
        const sermon = await this.sermonRepo.findOwnedById(userId, sermonId);
        if (!sermon) throw sermonNotFound();
        const ready = sermon.status === SermonStatus.READY;
        return {
            status: sermon.status,
            failedStep: sermon.failedStep,
            errorCode: sermon.errorCode,
            versesFound: ready ? await this.sermonRepo.countVerses(userId, sermonId) : null,
        };
    }

    async audioUrl(userId: string, sermonId: string, startMs: number | undefined): Promise<AudioUrlDto> {
        const sermon = await this.sermonRepo.findOwnedById(userId, sermonId);
        if (!sermon) throw sermonNotFound();
        if (!sermon.audioKey) throw AppException.notFound('No audio yet');
        const { url, expiresAt } = await this.storageService.presignGet(sermon.audioKey);
        return { url, expiresAt: expiresAt.toISOString(), startMs: startMs ?? null };
    }

    async list(userId: string, query: LibraryQueryDto): Promise<LibraryPageDto> {
        const limit = query.limit ?? PAGE_LIMIT_DEFAULT;
        const rows = await this.sermonRepo.listForLibrary(userId, {
            search: query.query ?? null,
            highlightsOnly: query.filter === LibraryFilter.HIGHLIGHTS,
            cursor: query.cursor ? decodeLibraryCursor(query.cursor) : null,
            limit,
        });
        const page = rows.slice(0, limit);
        const last = page.at(-1);
        return {
            items: page.map((row) => this.sermonMapper.toLibraryItem(row)),
            nextCursor: rows.length > limit && last ? encodeLibraryCursor({ recordedAt: last.sermon.recordedAt, id: last.sermon.id }) : null,
        };
    }

    async get(userId: string, sermonId: string): Promise<SermonDto> {
        const sermon = await this.sermonRepo.findOwnedWithNotes(userId, sermonId);
        if (!sermon) throw sermonNotFound();
        return this.sermonMapper.toSermon(sermon);
    }

    async transcript(userId: string, sermonId: string): Promise<TranscriptDto> {
        const sermon = await this.sermonRepo.findTranscript(userId, sermonId);
        if (!sermon) throw sermonNotFound();
        return {
            segments: (sermon.transcript ?? []).map(({ startMs, endMs, speaker, text }) => ({ startMs, endMs, speaker, text })),
            sermonStartMs: sermon.sermonStartMs,
            sermonEndMs: sermon.sermonEndMs,
        };
    }

    async update(userId: string, sermonId: string, dto: UpdateSermonDto): Promise<SermonDto> {
        const patch = Object.fromEntries(Object.entries(dto).filter(([, value]) => value !== undefined)) as SermonDetailsPatch;
        await this.txHost.withTransaction(async () => {
            const sermon = await this.sermonRepo.findOwnedById(userId, sermonId);
            if (!sermon) throw sermonNotFound();
            const start = patch.sermonStartMs === undefined ? sermon.sermonStartMs : patch.sermonStartMs;
            const end = patch.sermonEndMs === undefined ? sermon.sermonEndMs : patch.sermonEndMs;
            if (start !== null && end !== null && start >= end) throw invalidField('sermonEndMs', 'sermonEndMs must be after sermonStartMs');
            if (sermon.durationMs !== null && ((start ?? 0) > sermon.durationMs || (end ?? 0) > sermon.durationMs)) {
                throw invalidField('sermonEndMs', 'sermon bounds must be within the recording');
            }
            await this.sermonRepo.updateDetails(userId, sermonId, patch);
            if (SEARCHABLE_DETAILS.some((key) => key in patch)) await this.sermonRepo.refreshSearchVector(userId, sermonId);
        });
        return this.get(userId, sermonId);
    }

    // SPEC-GAP: the audio is deleted right away (best-effort) instead of by a scheduled cleanup.
    async remove(userId: string, sermonId: string): Promise<void> {
        if (!(await this.sermonRepo.softDelete(userId, sermonId))) throw sermonNotFound();
        await this.storageService.deletePrefix(sermonPrefix(userId, sermonId)).catch((error: unknown) => {
            this.logger.warn(`Could not delete the audio of sermon ${sermonId}: ${error instanceof Error ? error.message : String(error)}`);
        });
    }

    updateSummary(userId: string, sermonId: string, summary: string): Promise<SummaryDto> {
        return this.writeSummary(userId, sermonId, () => summary);
    }

    restoreSummary(userId: string, sermonId: string): Promise<SummaryDto> {
        return this.writeSummary(userId, sermonId, (summaryAi) => {
            if (summaryAi === null) throw AppException.conflict('This sermon has no AI summary to restore');
            return summaryAi;
        });
    }

    private writeSummary(userId: string, sermonId: string, next: (summaryAi: string | null) => string): Promise<SummaryDto> {
        return this.txHost.withTransaction(async () => {
            const sermon = await this.sermonRepo.findOwnedById(userId, sermonId);
            if (!sermon) throw sermonNotFound();
            const summary = next(sermon.summaryAi);
            await this.sermonRepo.updateSummary(userId, sermonId, summary);
            await this.sermonRepo.refreshSearchVector(userId, sermonId);
            return this.sermonMapper.toSummary({ summary, summaryAi: sermon.summaryAi });
        });
    }
}
