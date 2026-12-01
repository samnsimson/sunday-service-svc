import type { VerseRef } from '../types/verse-ref.type.js';
import { findBook } from './find-book.util.js';

const POINT = /^([1-3]?[A-Z]{2,3})\.(\d{1,3})(?:\.(\d{1,3}))?$/i;

interface Point {
    book: string;
    chapter: number;
    verse: number | null;
}

function parsePoint(text: string): Point | null {
    const match = POINT.exec(text);
    if (!match) return null;
    const book = findBook(match[1]);
    const chapter = Number(match[2]);
    const verse = match[3] === undefined ? null : Number(match[3]);
    if (!book || chapter < 1 || chapter > book.chapters || verse === 0) return null;
    return { book: book.osis, chapter, verse };
}

function parseEnd(text: string, start: Point): Point | null {
    if (/^\d{1,3}$/.test(text)) {
        return start.verse === null ? parsePoint(`${start.book}.${text}`) : { ...start, verse: Number(text) };
    }
    return parsePoint(text);
}

function isBefore(a: Point, b: Point): boolean {
    if (a.chapter !== b.chapter) return a.chapter < b.chapter;
    return (a.verse ?? 0) < (b.verse ?? 0);
}

export function parseOsisRef(ref: string): VerseRef | null {
    const [startText, endText, ...rest] = ref.trim().split('-');
    if (rest.length) return null;
    const start = parsePoint(startText);
    if (!start) return null;
    const end = endText === undefined ? start : parseEnd(endText, start);
    if (!end || end.book !== start.book || (start.verse === null) !== (end.verse === null) || isBefore(end, start)) return null;
    return { book: start.book, startChapter: start.chapter, startVerse: start.verse, endChapter: end.chapter, endVerse: end.verse };
}
