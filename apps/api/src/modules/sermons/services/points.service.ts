import { Injectable } from '@nestjs/common';
import { AppException } from '@app/core';
import { type SermonPointEntity, type SermonPointPatch, SermonsRepository, type TransactionalAdapterTypeOrm, TransactionHost } from '@app/database';
import { UNDO_DELETE_WINDOW_MS } from '../constants/sermons.constant.js';
import type { PointDto } from '../dto/notes/point.dto.js';
import type { CreatePointDto } from '../dto/points/create-point.dto.js';
import type { UpdatePointDto } from '../dto/points/update-point.dto.js';
import { SermonMapper } from '../mappers/sermon.mapper.js';
import { SermonsUtils } from '../utils/sermons.util.js';
import { CommonUtils } from '../../../common/utils/common.util.js';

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
            SermonsUtils.assertHighlights(highlights, dto.text.length);
            const point = await this.sermonRepo.createPoint(userId, sermonId, {
                text: dto.text,
                aiText: null,
                highlights,
                verseRefs: SermonsUtils.normalizeVerseRefs(dto.verseRefs ?? []),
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
            if (dto.highlights) SermonsUtils.assertHighlights(dto.highlights, text.length);
            const patch: SermonPointPatch = {
                text,
                highlights: dto.highlights ?? SermonsUtils.fitHighlights(point.highlights, text.length),
                ...(dto.verseRefs && { verseRefs: SermonsUtils.normalizeVerseRefs(dto.verseRefs) }),
                ...(text !== point.text && { editedAt: SermonsUtils.pointEditedAt(point.aiText, text, new Date()) }),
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
                highlights: SermonsUtils.fitHighlights(point.highlights, point.aiText.length),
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
            if (!point) throw SermonsUtils.pointNotFound();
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
            if (ids.length !== live.size || ids.some((id) => !live.has(id)))
                throw CommonUtils.invalidField('ids', 'ids must list every point of the sermon exactly once');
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
        if (!(await this.sermonRepo.findOwnedById(userId, sermonId))) throw SermonsUtils.sermonNotFound();
    }

    private async requirePoint(userId: string, sermonId: string, pointId: string): Promise<SermonPointEntity> {
        await this.requireSermon(userId, sermonId);
        const point = await this.sermonRepo.findPoint(userId, sermonId, pointId);
        if (!point) throw SermonsUtils.pointNotFound();
        return point;
    }
}
