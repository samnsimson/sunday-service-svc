import { Injectable } from '@nestjs/common';
import { compareBooks, formatOsisRef, formatRefDisplay, lookupPassage, parseOsisRef, refsOverlap } from '@app/bible';
import type { Translation } from '@app/contracts';
import { AppException } from '@app/core';
import { SermonsRepository } from '@app/database';
import { invalidField } from '../../../common/utils/invalid-field.util.js';
import type { PassageDto } from '../dto/passage.dto.js';
import type { VerseIndexEntryDto } from '../dto/verse-index-entry.dto.js';
import type { VerseOccurrenceDto } from '../dto/verse-occurrence.dto.js';

@Injectable()
export class VersesService {
    constructor(private readonly sermonRepo: SermonsRepository) {}

    async index(userId: string): Promise<VerseIndexEntryDto[]> {
        const rows = await this.sermonRepo.verseIndex(userId);
        return rows
            .sort((a, b) => compareBooks(a.book, b.book) || a.chapter - b.chapter)
            .map(({ book, chapter, sermonCount }) => ({
                book,
                chapter,
                display: formatRefDisplay({ book, startChapter: chapter, startVerse: null, endChapter: chapter, endVerse: null }),
                sermonCount,
            }));
    }

    async occurrences(userId: string, ref: string): Promise<VerseOccurrenceDto[]> {
        const target = parseOsisRef(ref);
        if (!target) throw invalidField('ref', `"${ref}" is not a known reference like JHN.15.5 or GAL.5.22-GAL.5.23`);
        const rows = await this.sermonRepo.verseOccurrencesInBook(userId, target.book);
        return rows
            .filter((row) => {
                const stored = parseOsisRef(row.ref);
                return stored !== null && refsOverlap(stored, target);
            })
            .map((row) => ({ ...row, recordedAt: row.recordedAt.toISOString() }));
    }

    async passage(translation: Translation, ref: string): Promise<PassageDto> {
        const parsed = parseOsisRef(ref);
        const verses = parsed && (await lookupPassage(translation, parsed));
        if (!parsed || !verses) throw AppException.notFound(`No ${translation} text for "${ref}"`);
        return { translation, ref: formatOsisRef(parsed), display: formatRefDisplay(parsed), verses };
    }
}
