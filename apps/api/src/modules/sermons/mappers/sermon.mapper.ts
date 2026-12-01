import { Injectable } from '@nestjs/common';
import type { LibraryRow, SermonEntity, SermonPointEntity, SermonTakeawayEntity, SermonWithNotes } from '@app/database';
import type { LibraryItemDto } from '../dto/library/library-item.dto.js';
import type { PointDto } from '../dto/notes/point.dto.js';
import type { TakeawayDto } from '../dto/notes/takeaway.dto.js';
import type { SermonDto } from '../dto/sermon/sermon.dto.js';
import type { SummaryDto } from '../dto/sermon/summary.dto.js';

@Injectable()
export class SermonMapper {
    toSermon({ sermon, points, verses, quotes, takeaways, marks }: SermonWithNotes): SermonDto {
        return {
            id: sermon.id,
            title: sermon.title,
            preacher: sermon.preacher,
            church: sermon.church,
            series: sermon.series,
            mainPassage: sermon.mainPassage,
            recordedAt: sermon.recordedAt.toISOString(),
            durationMs: sermon.durationMs,
            status: sermon.status,
            failedStep: sermon.failedStep,
            errorCode: sermon.errorCode,
            summary: sermon.summary,
            summaryAi: sermon.summaryAi,
            summaryEdited: this.toSummary(sermon).edited,
            sermonStartMs: sermon.sermonStartMs,
            sermonEndMs: sermon.sermonEndMs,
            points: points.map((point) => this.toPoint(point)),
            verses: verses.map(({ id, ref, display, startMs, endMs }) => ({ id, ref, display, startMs, endMs })),
            quotes: quotes.map(({ id, text, startMs, markedByUser }) => ({ id, text, startMs, markedByUser })),
            takeaways: takeaways.map((takeaway) => this.toTakeaway(takeaway)),
            marks: marks.map(({ id, atMs, note }) => ({ id, atMs, note })),
            createdAt: sermon.createdAt.toISOString(),
            updatedAt: sermon.updatedAt.toISOString(),
        };
    }

    toLibraryItem({ sermon, pointCount, verseCount, hasHighlights, snippet }: LibraryRow): LibraryItemDto {
        return {
            id: sermon.id,
            title: sermon.title,
            preacher: sermon.preacher,
            church: sermon.church,
            series: sermon.series,
            mainPassage: sermon.mainPassage,
            recordedAt: sermon.recordedAt.toISOString(),
            durationMs: sermon.durationMs,
            status: sermon.status,
            pointCount,
            verseCount,
            hasHighlights,
            snippet,
        };
    }

    toPoint(point: SermonPointEntity): PointDto {
        return {
            id: point.id,
            position: point.position,
            text: point.text,
            aiText: point.aiText,
            highlights: point.highlights.map(({ start, end }) => ({ start, end })),
            startMs: point.startMs,
            verseRefs: point.verseRefs,
            editedAt: point.editedAt?.toISOString() ?? null,
        };
    }

    toTakeaway(takeaway: SermonTakeawayEntity): TakeawayDto {
        return { id: takeaway.id, text: takeaway.text, done: takeaway.done, position: takeaway.position };
    }

    toSummary({ summary, summaryAi }: Pick<SermonEntity, 'summary' | 'summaryAi'>): SummaryDto {
        return { summary, summaryAi, edited: summaryAi !== null && summary !== summaryAi };
    }
}
