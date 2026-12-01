import type { VerseRef } from '../types/verse-ref.type.js';

const LAST_VERSE = 999;

const start = (ref: VerseRef) => ref.startChapter * 1000 + (ref.startVerse ?? 1);
const end = (ref: VerseRef) => ref.endChapter * 1000 + (ref.endVerse ?? LAST_VERSE);

export function refsOverlap(a: VerseRef, b: VerseRef): boolean {
    return a.book === b.book && start(a) <= end(b) && start(b) <= end(a);
}
