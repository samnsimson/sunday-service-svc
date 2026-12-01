import { Injectable } from '@nestjs/common';
import { TransactionHost } from '@nestjs-cls/transactional';
import type { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';
import { ErrorCode, SermonStatus } from '@app/contracts';
import type { EntityTarget, ObjectLiteral, Repository } from 'typeorm';
import { SERMON_SEARCH_VECTOR_SQL } from '../constants/sermon-search-vector-sql.constant.js';
import { SermonMarkEntity } from '../entities/sermon-mark.entity.js';
import { SermonPointEntity } from '../entities/sermon-point.entity.js';
import { SermonQuoteEntity } from '../entities/sermon-quote.entity.js';
import { SermonTakeawayEntity } from '../entities/sermon-takeaway.entity.js';
import { SermonVerseEntity } from '../entities/sermon-verse.entity.js';
import { SermonEntity } from '../entities/sermon.entity.js';
import type { LibraryQuery } from '../types/library-query.type.js';
import type { NewRecordingSermon } from '../types/new-recording-sermon.type.js';
import type { NewSermonMark } from '../types/new-sermon-mark.type.js';
import type { SermonOwner } from '../types/sermon-owner.type.js';
import type { LibraryRow } from '../types/library-row.type.js';
import type { NewSermonPoint } from '../types/new-sermon-point.type.js';
import type { SermonDetailsPatch } from '../types/sermon-details-patch.type.js';
import type { SermonPointPatch } from '../types/sermon-point-patch.type.js';
import type { SermonTakeawayPatch } from '../types/sermon-takeaway-patch.type.js';
import type { SermonWithNotes } from '../types/sermon-with-notes.type.js';
import type { VerseIndexRow } from '../types/verse-index-row.type.js';
import type { VerseOccurrenceRow } from '../types/verse-occurrence-row.type.js';
import { BaseRepository } from './base.repository.js';

const LIVE_POINTS = `FROM sermon_points p WHERE p.sermon_id = s.id AND p.deleted_at IS NULL`;
const HEADLINE_OPTIONS = 'StartSel=<mark>, StopSel=</mark>, MaxFragments=1, MaxWords=24, MinWords=10';

interface LibraryRaw {
    point_count: number;
    verse_count: number;
    has_highlights: boolean;
    snippet: string | null;
}

type SermonTranscript = Pick<SermonEntity, 'transcript' | 'sermonStartMs' | 'sermonEndMs'>;

@Injectable()
export class SermonsRepository extends BaseRepository<SermonEntity> {
    constructor(txHost: TransactionHost<TransactionalAdapterTypeOrm>) {
        super(txHost, SermonEntity);
    }

    async listForLibrary(userId: string, { search, highlightsOnly, cursor, limit }: LibraryQuery): Promise<LibraryRow[]> {
        const qb = this.repo
            .createQueryBuilder('s')
            .addSelect(`(SELECT count(*)::int ${LIVE_POINTS})`, 'point_count')
            .addSelect(`(SELECT count(*)::int FROM sermon_verses v WHERE v.sermon_id = s.id AND v.deleted_at IS NULL)`, 'verse_count')
            .addSelect(`EXISTS (SELECT 1 ${LIVE_POINTS} AND jsonb_array_length(p.highlights) > 0)`, 'has_highlights')
            .where('s.user_id = :userId', { userId })
            .orderBy('s.recorded_at', 'DESC')
            .addOrderBy('s.id', 'DESC')
            .limit(limit + 1);
        if (search) {
            qb.addSelect(
                `ts_headline('english', concat_ws(' ', s.summary, (SELECT string_agg(p.text, ' ' ORDER BY p.position) ${LIVE_POINTS})), websearch_to_tsquery('english', :search), '${HEADLINE_OPTIONS}')`,
                'snippet',
            ).andWhere(`s.search_vector @@ websearch_to_tsquery('english', :search)`, { search });
        }
        if (highlightsOnly) qb.andWhere(`EXISTS (SELECT 1 ${LIVE_POINTS} AND jsonb_array_length(p.highlights) > 0)`);
        if (cursor) qb.andWhere('(s.recorded_at, s.id) < (:cursorAt, :cursorId)', { cursorAt: cursor.recordedAt, cursorId: cursor.id });

        const { entities, raw } = await qb.getRawAndEntities<LibraryRaw>();
        return entities.map((sermon, i) => ({
            sermon,
            pointCount: raw[i].point_count,
            verseCount: raw[i].verse_count,
            hasHighlights: raw[i].has_highlights,
            snippet: search ? raw[i].snippet : null,
        }));
    }

    async createForRecording(userId: string, sermon: NewRecordingSermon): Promise<SermonEntity | null> {
        await this.repo
            .createQueryBuilder()
            .insert()
            .values({ ...sermon, userId, status: SermonStatus.RECORDING })
            .orIgnore()
            .execute();
        return this.repo.findOne({ where: { userId, clientId: sermon.clientId }, withDeleted: true });
    }

    async beginProcessing(userId: string, sermonId: string, durationMs: number): Promise<boolean> {
        const result = await this.repo.update({ id: sermonId, userId, status: SermonStatus.RECORDING }, { status: SermonStatus.UPLOADING, durationMs });
        return (result.affected ?? 0) > 0;
    }

    async replaceMarks(userId: string, sermonId: string, marks: NewSermonMark[]): Promise<void> {
        const repo = this.child(SermonMarkEntity);
        await repo.delete({ sermonId, userId });
        if (marks.length) await repo.insert(marks.map((mark) => ({ ...mark, sermonId, userId })));
    }

    countVerses(userId: string, sermonId: string): Promise<number> {
        return this.child(SermonVerseEntity).countBy({ sermonId, userId });
    }

    async failAbandonedUploads(idleSince: Date): Promise<number> {
        const result = await this.repo
            .createQueryBuilder()
            .update()
            .set({ status: SermonStatus.FAILED, errorCode: ErrorCode.UPLOAD_ABANDONED })
            .where('deleted_at IS NULL AND status IN (:...statuses) AND updated_at < :idleSince', {
                statuses: [SermonStatus.RECORDING, SermonStatus.UPLOADING],
                idleSince,
            })
            .andWhere('NOT EXISTS (SELECT 1 FROM audio_chunks c WHERE c.sermon_id = sermons.id AND c.updated_at >= :idleSince)')
            .execute();
        return result.affected ?? 0;
    }

    findAbandonedChunkOwners(failedBefore: Date): Promise<SermonOwner[]> {
        return this.txHost.tx.query(
            `SELECT s.user_id AS "userId", s.id AS "sermonId" FROM sermons s
             WHERE s.status = $1 AND s.error_code = $2 AND s.updated_at < $3
               AND EXISTS (SELECT 1 FROM audio_chunks c WHERE c.sermon_id = s.id)`,
            [SermonStatus.FAILED, ErrorCode.UPLOAD_ABANDONED, failedBefore],
        );
    }

    findOwnedById(userId: string, sermonId: string): Promise<SermonEntity | null> {
        return this.repo.findOneBy({ id: sermonId, userId });
    }

    async findOwnedWithNotes(userId: string, sermonId: string): Promise<SermonWithNotes | null> {
        const sermon = await this.findOwnedById(userId, sermonId);
        if (!sermon) return null;
        const where = { sermonId, userId };
        const [points, verses, quotes, takeaways, marks] = await Promise.all([
            this.child(SermonPointEntity).find({ where, order: { position: 'ASC' } }),
            this.child(SermonVerseEntity).find({ where, order: { position: 'ASC' } }),
            this.child(SermonQuoteEntity).find({ where, order: { startMs: { direction: 'ASC', nulls: 'LAST' }, createdAt: 'ASC' } }),
            this.child(SermonTakeawayEntity).find({ where, order: { position: 'ASC' } }),
            this.child(SermonMarkEntity).find({ where, order: { atMs: 'ASC' } }),
        ]);
        return { sermon, points, verses, quotes, takeaways, marks };
    }

    findTranscript(userId: string, sermonId: string): Promise<SermonTranscript | null> {
        return this.repo
            .createQueryBuilder('s')
            .select(['s.id', 's.sermonStartMs', 's.sermonEndMs'])
            .addSelect('s.transcript')
            .where('s.id = :sermonId AND s.user_id = :userId', { sermonId, userId })
            .getOne();
    }

    async updateDetails(userId: string, sermonId: string, patch: SermonDetailsPatch): Promise<void> {
        if (Object.keys(patch).length) await this.repo.update({ id: sermonId, userId }, patch);
    }

    async updateSummary(userId: string, sermonId: string, summary: string | null): Promise<void> {
        await this.repo.update({ id: sermonId, userId }, { summary });
    }

    async softDelete(userId: string, sermonId: string): Promise<boolean> {
        const result = await this.repo.softDelete({ id: sermonId, userId });
        return (result.affected ?? 0) > 0;
    }

    async refreshSearchVector(userId: string, sermonId: string): Promise<void> {
        await this.txHost.tx.query(SERMON_SEARCH_VECTOR_SQL, [sermonId, userId]);
    }

    findPoint(userId: string, sermonId: string, pointId: string, withDeleted = false): Promise<SermonPointEntity | null> {
        return this.child(SermonPointEntity).findOne({ where: { id: pointId, sermonId, userId }, withDeleted });
    }

    listLivePoints(userId: string, sermonId: string): Promise<SermonPointEntity[]> {
        return this.child(SermonPointEntity).find({ where: { sermonId, userId }, order: { position: 'ASC' } });
    }

    async createPoint(userId: string, sermonId: string, point: NewSermonPoint): Promise<SermonPointEntity> {
        const points = this.child(SermonPointEntity);
        const position = (await points.countBy({ sermonId, userId })) + 1;
        return points.save(points.create({ ...point, sermonId, userId, position, editedAt: null }));
    }

    async updatePoint(userId: string, pointId: string, patch: SermonPointPatch): Promise<void> {
        if (Object.keys(patch).length) await this.child(SermonPointEntity).update({ id: pointId, userId }, patch);
    }

    async softDeletePoint(userId: string, sermonId: string, pointId: string): Promise<void> {
        await this.child(SermonPointEntity).softDelete({ id: pointId, sermonId, userId });
        await this.renumberPoints(userId, sermonId);
    }

    async undeletePoint(userId: string, sermonId: string, point: SermonPointEntity): Promise<void> {
        await this.txHost.tx.query(
            `UPDATE sermon_points SET position = position + 1 WHERE sermon_id = $1 AND user_id = $2 AND deleted_at IS NULL AND position >= $3`,
            [sermonId, userId, point.position],
        );
        await this.child(SermonPointEntity).restore({ id: point.id, sermonId, userId });
        await this.renumberPoints(userId, sermonId);
    }

    async setPointPositions(userId: string, sermonId: string, ids: string[]): Promise<void> {
        await this.txHost.tx.query(
            `UPDATE sermon_points p SET position = x.ord
             FROM unnest($1::uuid[]) WITH ORDINALITY AS x(id, ord)
             WHERE p.id = x.id AND p.sermon_id = $2 AND p.user_id = $3 AND p.deleted_at IS NULL`,
            [ids, sermonId, userId],
        );
    }

    findTakeaway(userId: string, sermonId: string, takeawayId: string): Promise<SermonTakeawayEntity | null> {
        return this.child(SermonTakeawayEntity).findOneBy({ id: takeawayId, sermonId, userId });
    }

    async updateTakeaway(userId: string, takeawayId: string, patch: SermonTakeawayPatch): Promise<void> {
        if (Object.keys(patch).length) await this.child(SermonTakeawayEntity).update({ id: takeawayId, userId }, patch);
    }

    verseIndex(userId: string): Promise<VerseIndexRow[]> {
        return this.txHost.tx.query(
            `SELECT v.book, v.chapter, count(DISTINCT v.sermon_id)::int AS "sermonCount"
             FROM sermon_verses v JOIN sermons s ON s.id = v.sermon_id AND s.deleted_at IS NULL
             WHERE v.user_id = $1 AND v.deleted_at IS NULL
             GROUP BY v.book, v.chapter`,
            [userId],
        );
    }

    verseOccurrencesInBook(userId: string, book: string): Promise<VerseOccurrenceRow[]> {
        return this.txHost.tx.query(
            `SELECT v.sermon_id AS "sermonId", s.title AS "sermonTitle", s.recorded_at AS "recordedAt", v.ref, v.display, v.start_ms AS "startMs"
             FROM sermon_verses v JOIN sermons s ON s.id = v.sermon_id AND s.deleted_at IS NULL
             WHERE v.user_id = $1 AND v.book = $2 AND v.deleted_at IS NULL
             ORDER BY s.recorded_at DESC, v.position ASC`,
            [userId, book],
        );
    }

    private child<E extends ObjectLiteral>(entity: EntityTarget<E>): Repository<E> {
        return this.txHost.tx.getRepository(entity);
    }

    private async renumberPoints(userId: string, sermonId: string): Promise<void> {
        await this.txHost.tx.query(
            `UPDATE sermon_points p SET position = r.rn
             FROM (SELECT id, row_number() OVER (ORDER BY position, created_at) AS rn FROM sermon_points
                   WHERE sermon_id = $1 AND user_id = $2 AND deleted_at IS NULL) r
             WHERE p.id = r.id AND p.position <> r.rn`,
            [sermonId, userId],
        );
    }
}
