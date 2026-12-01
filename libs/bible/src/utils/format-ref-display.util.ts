import type { VerseRef } from '../types/verse-ref.type.js';
import { findBook } from './find-book.util.js';

export function formatRefDisplay(ref: VerseRef): string {
    const book = findBook(ref.book);
    const name = ref.startVerse === null && ref.startChapter !== ref.endChapter ? (book?.name ?? ref.book) : (book?.refName ?? ref.book);
    if (ref.startVerse === null || ref.endVerse === null) {
        return ref.startChapter === ref.endChapter ? `${name} ${ref.startChapter}` : `${name} ${ref.startChapter}–${ref.endChapter}`;
    }
    const start = `${ref.startChapter}:${ref.startVerse}`;
    if (ref.startChapter !== ref.endChapter) return `${name} ${start}–${ref.endChapter}:${ref.endVerse}`;
    return ref.startVerse === ref.endVerse ? `${name} ${start}` : `${name} ${start}–${ref.endVerse}`;
}
