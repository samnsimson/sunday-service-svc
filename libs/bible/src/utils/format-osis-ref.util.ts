import type { VerseRef } from '../types/verse-ref.type.js';

const point = (book: string, chapter: number, verse: number | null) => (verse === null ? `${book}.${chapter}` : `${book}.${chapter}.${verse}`);

export function formatOsisRef(ref: VerseRef): string {
    const start = point(ref.book, ref.startChapter, ref.startVerse);
    const end = point(ref.book, ref.endChapter, ref.endVerse);
    return start === end ? start : `${start}-${end}`;
}
