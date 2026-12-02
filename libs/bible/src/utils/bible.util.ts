import { readFile } from 'node:fs/promises';
import { BIBLE_DATA_URLS, BOOKS } from '../constants/bible.constant.js';
import type { BibleBook } from '../types/bible-book.type.js';
import type { BibleTranslation } from '../types/bible-translation.type.js';
import type { BibleVerse } from '../types/bible-verse.type.js';
import type { VerseRef } from '../types/verse-ref.type.js';

type BibleText = Record<string, string[][]>;

interface Point {
    book: string;
    chapter: number;
    verse: number | null;
}

const ORDER = new Map(BOOKS.map((book, index) => [book.osis, index]));
const BY_OSIS = new Map(BOOKS.map((book) => [book.osis, book]));
const POINT = /^([1-3]?[A-Z]{2,3})\.(\d{1,3})(?:\.(\d{1,3}))?$/i;
const LAST_VERSE = 999;
const loaded = new Map<BibleTranslation, Promise<BibleText>>();

const osisPoint = (book: string, chapter: number, verse: number | null) => (verse === null ? `${book}.${chapter}` : `${book}.${chapter}.${verse}`);
const refStart = (ref: VerseRef) => ref.startChapter * 1000 + (ref.startVerse ?? 1);
const refEnd = (ref: VerseRef) => ref.endChapter * 1000 + (ref.endVerse ?? LAST_VERSE);

function load(translation: BibleTranslation): Promise<BibleText> {
    let text = loaded.get(translation);
    if (!text) {
        text = readFile(BIBLE_DATA_URLS[translation], 'utf8').then((json) => JSON.parse(json) as BibleText);
        text.catch(() => loaded.delete(translation));
        loaded.set(translation, text);
    }
    return text;
}

function parsePoint(text: string): Point | null {
    const match = POINT.exec(text);
    if (!match) return null;
    const book = BibleUtils.findBook(match[1]);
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

export class BibleUtils {
    static compareBooks(a: string, b: string): number {
        return (ORDER.get(a) ?? Number.MAX_SAFE_INTEGER) - (ORDER.get(b) ?? Number.MAX_SAFE_INTEGER);
    }

    static findBook(osis: string): BibleBook | undefined {
        return BY_OSIS.get(osis.toUpperCase());
    }

    static formatOsisRef(ref: VerseRef): string {
        const start = osisPoint(ref.book, ref.startChapter, ref.startVerse);
        const end = osisPoint(ref.book, ref.endChapter, ref.endVerse);
        return start === end ? start : `${start}-${end}`;
    }

    static formatRefDisplay(ref: VerseRef): string {
        const book = BibleUtils.findBook(ref.book);
        const name = ref.startVerse === null && ref.startChapter !== ref.endChapter ? (book?.name ?? ref.book) : (book?.refName ?? ref.book);
        if (ref.startVerse === null || ref.endVerse === null) {
            return ref.startChapter === ref.endChapter ? `${name} ${ref.startChapter}` : `${name} ${ref.startChapter}–${ref.endChapter}`;
        }
        const start = `${ref.startChapter}:${ref.startVerse}`;
        if (ref.startChapter !== ref.endChapter) return `${name} ${start}–${ref.endChapter}:${ref.endVerse}`;
        return ref.startVerse === ref.endVerse ? `${name} ${start}` : `${name} ${start}–${ref.endVerse}`;
    }

    static async lookupPassage(translation: BibleTranslation, ref: VerseRef): Promise<BibleVerse[] | null> {
        const chapters = (await load(translation))[ref.book];
        if (!chapters) return null;
        const verses: BibleVerse[] = [];
        for (let chapter = ref.startChapter; chapter <= ref.endChapter; chapter++) {
            const texts = chapters[chapter - 1];
            if (!texts?.length) return null;
            const first = chapter === ref.startChapter ? (ref.startVerse ?? 1) : 1;
            const last = chapter === ref.endChapter ? (ref.endVerse ?? texts.length) : texts.length;
            if (last > texts.length) return null;
            for (let verse = first; verse <= last; verse++) {
                if (texts[verse - 1]) verses.push({ chapter, verse, text: texts[verse - 1] });
            }
        }
        return verses.length ? verses : null;
    }

    static parseOsisRef(ref: string): VerseRef | null {
        const [startText, endText, ...rest] = ref.trim().split('-');
        if (rest.length) return null;
        const start = parsePoint(startText);
        if (!start) return null;
        const end = endText === undefined ? start : parseEnd(endText, start);
        if (!end || end.book !== start.book || (start.verse === null) !== (end.verse === null) || isBefore(end, start)) return null;
        return { book: start.book, startChapter: start.chapter, startVerse: start.verse, endChapter: end.chapter, endVerse: end.verse };
    }

    static refsOverlap(a: VerseRef, b: VerseRef): boolean {
        return a.book === b.book && refStart(a) <= refEnd(b) && refStart(b) <= refEnd(a);
    }
}
