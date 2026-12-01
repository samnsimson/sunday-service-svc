import { Injectable } from '@nestjs/common';
import { PAGE_LIMIT_DEFAULT } from '@app/contracts';
import { AppException } from '@app/core';
import { SermonsRepository, type SermonDetailsPatch, type TransactionalAdapterTypeOrm, TransactionHost } from '@app/database';
import type { LibraryPageDto } from '../dto/library/library-page.dto.js';
import type { LibraryQueryDto } from '../dto/library/library-query.dto.js';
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
    constructor(
        private readonly sermonRepo: SermonsRepository,
        private readonly txHost: TransactionHost<TransactionalAdapterTypeOrm>,
        private readonly sermonMapper: SermonMapper,
    ) {}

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

    // SPEC-GAP: deleting the sermon's audio from storage arrives with the storage lib in B3.
    async remove(userId: string, sermonId: string): Promise<void> {
        if (!(await this.sermonRepo.softDelete(userId, sermonId))) throw sermonNotFound();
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
