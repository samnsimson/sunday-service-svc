import { isUUID } from 'class-validator';
import { BibleUtils } from '@app/bible';
import { AppException } from '@app/core';
import type { HighlightRange, LibraryCursor } from '@app/database';
import { CommonUtils } from '../../../common/utils/common.util.js';

export class SermonsUtils {
    static assertHighlights(ranges: HighlightRange[], textLength: number): void {
        const bad = ranges.findIndex(({ start, end }) => start >= end || end > textLength);
        if (bad >= 0) throw CommonUtils.invalidField(`highlights.${bad}`, `highlight must satisfy 0 <= start < end <= ${textLength} (the text length)`);
    }

    static decodeLibraryCursor(cursor: string): LibraryCursor {
        const [at, id, ...rest] = Buffer.from(cursor, 'base64url').toString('utf8').split('|');
        const recordedAt = new Date(at);
        if (rest.length || !id || !isUUID(id) || Number.isNaN(recordedAt.getTime())) throw CommonUtils.invalidField('cursor', 'cursor is invalid');
        return { recordedAt, id };
    }

    static encodeLibraryCursor({ recordedAt, id }: LibraryCursor): string {
        return Buffer.from(`${recordedAt.toISOString()}|${id}`).toString('base64url');
    }

    static fitHighlights(ranges: HighlightRange[], textLength: number): HighlightRange[] {
        return ranges.filter((range) => range.end <= textLength);
    }

    static normalizeVerseRefs(refs: string[]): string[] {
        const normalized = refs.map((ref, i) => {
            const parsed = BibleUtils.parseOsisRef(ref);
            if (!parsed) throw CommonUtils.invalidField(`verseRefs.${i}`, `"${ref}" is not a known reference like JHN.15.5 or GAL.5.22-GAL.5.23`);
            return BibleUtils.formatOsisRef(parsed);
        });
        return [...new Set(normalized)];
    }

    static pointEditedAt(aiText: string | null, text: string, now: Date): Date | null {
        return aiText === null || aiText === text ? null : now;
    }

    static pointNotFound(): AppException {
        return AppException.notFound('Point not found');
    }

    static sermonNotFound(): AppException {
        return AppException.notFound('Sermon not found');
    }
}
