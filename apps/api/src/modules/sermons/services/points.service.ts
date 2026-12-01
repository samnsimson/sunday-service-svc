import { Injectable } from '@nestjs/common';
import { AppException } from '@app/core';
import { type SermonPointEntity, type SermonPointPatch, SermonsRepository, type TransactionalAdapterTypeOrm, TransactionHost } from '@app/database';
import { UNDO_DELETE_WINDOW_MS } from '../constants/undo-delete-window-ms.constant.js';
import type { PointDto } from '../dto/notes/point.dto.js';
import type { CreatePointDto } from '../dto/points/create-point.dto.js';
import type { UpdatePointDto } from '../dto/points/update-point.dto.js';
import { SermonMapper } from '../mappers/sermon.mapper.js';
import { assertHighlights } from '../utils/assert-highlights.util.js';
import { fitHighlights } from '../utils/fit-highlights.util.js';
import { invalidField } from '../../../common/utils/invalid-field.util.js';
import { normalizeVerseRefs } from '../utils/normalize-verse-refs.util.js';
import { pointEditedAt } from '../utils/point-edited-at.util.js';
import { pointNotFound } from '../utils/point-not-found.util.js';
import { sermonNotFound } from '../utils/sermon-not-found.util.js';

@Injectable()
export class PointsService {
    constructor(
        private readonly sermonRepo: SermonsRepository,
        private readonly txHost: TransactionHost<TransactionalAdapterTypeOrm>,
        private readonly sermonMapper: SermonMapper,
    ) {}

    create(userId: string, sermonId: string, dto: CreatePointDto): Promise<PointDto> {
        return this.txHost.withTransaction(async () => {
            await this.requireSermon(userId, sermonId);
            const highlights = dto.highlights ?? [];
            assertHighlights(highlights, dto.text.length);
            const point = await this.sermonRepo.createPoint(userId, sermonId, {
                text: dto.text,
                aiText: null,
                highlights,
                verseRefs: normalizeVerseRefs(dto.verseRefs ?? []),
                startMs: dto.startMs ?? null,
            });
            await this.sermonRepo.refreshSearchVector(userId, sermonId);
            return this.sermonMapper.toPoint(point);
        });
    }

    update(userId: string, sermonId: string, pointId: string, dto: UpdatePointDto): Promise<PointDto> {
        return this.txHost.withTransaction(async () => {
            const point = await this.requirePoint(userId, sermonId, pointId);
            const text = dto.text ?? point.text;
            if (dto.highlights) assertHighlights(dto.highlights, text.length);
            const patch: SermonPointPatch = {
                text,
                highlights: dto.highlights ?? fitHighlights(point.highlights, text.length),
                ...(dto.verseRefs && { verseRefs: normalizeVerseRefs(dto.verseRefs) }),
                ...(text !== point.text && { editedAt: pointEditedAt(point.aiText, text, new Date()) }),
            };
            return this.write(userId, sermonId, point, patch);
        });
    }

    restore(userId: string, sermonId: string, pointId: string): Promise<PointDto> {
        return this.txHost.withTransaction(async () => {
            const point = await this.requirePoint(userId, sermonId, pointId);
            if (point.aiText === null) throw AppException.conflict('This point is your own, so there is no AI original to restore');
            return this.write(userId, sermonId, point, {
                text: point.aiText,
                editedAt: null,
                highlights: fitHighlights(point.highlights, point.aiText.length),
            });
        });
    }

    async remove(userId: string, sermonId: string, pointId: string): Promise<void> {
        await this.txHost.withTransaction(async () => {
            await this.requirePoint(userId, sermonId, pointId);
            await this.sermonRepo.softDeletePoint(userId, sermonId, pointId);
            await this.sermonRepo.refreshSearchVector(userId, sermonId);
        });
    }

    undoDelete(userId: string, sermonId: string, pointId: string): Promise<PointDto> {
        return this.txHost.withTransaction(async () => {
            await this.requireSermon(userId, sermonId);
            const point = await this.sermonRepo.findPoint(userId, sermonId, pointId, true);
            if (!point) throw pointNotFound();
            if (!point.deletedAt) throw AppException.conflict("This point isn't deleted");
            if (Date.now() - point.deletedAt.getTime() > UNDO_DELETE_WINDOW_MS) throw AppException.conflict('The time to undo this delete has passed');
            await this.sermonRepo.undeletePoint(userId, sermonId, point);
            await this.sermonRepo.refreshSearchVector(userId, sermonId);
            return this.sermonMapper.toPoint(await this.requirePoint(userId, sermonId, pointId));
        });
    }

    reorder(userId: string, sermonId: string, ids: string[]): Promise<PointDto[]> {
        return this.txHost.withTransaction(async () => {
            await this.requireSermon(userId, sermonId);
            const live = new Set((await this.sermonRepo.listLivePoints(userId, sermonId)).map((point) => point.id));
            if (ids.length !== live.size || ids.some((id) => !live.has(id))) throw invalidField('ids', 'ids must list every point of the sermon exactly once');
            await this.sermonRepo.setPointPositions(userId, sermonId, ids);
            return (await this.sermonRepo.listLivePoints(userId, sermonId)).map((point) => this.sermonMapper.toPoint(point));
        });
    }

    private async write(userId: string, sermonId: string, point: SermonPointEntity, patch: SermonPointPatch): Promise<PointDto> {
        await this.sermonRepo.updatePoint(userId, point.id, patch);
        if (patch.text !== undefined && patch.text !== point.text) await this.sermonRepo.refreshSearchVector(userId, sermonId);
        return this.sermonMapper.toPoint(await this.requirePoint(userId, sermonId, point.id));
    }

    private async requireSermon(userId: string, sermonId: string): Promise<void> {
        if (!(await this.sermonRepo.findOwnedById(userId, sermonId))) throw sermonNotFound();
    }

    private async requirePoint(userId: string, sermonId: string, pointId: string): Promise<SermonPointEntity> {
        await this.requireSermon(userId, sermonId);
        const point = await this.sermonRepo.findPoint(userId, sermonId, pointId);
        if (!point) throw pointNotFound();
        return point;
    }
}
