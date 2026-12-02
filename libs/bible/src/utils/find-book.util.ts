import { BOOKS } from '../constants/bible.constant.js';
import type { BibleBook } from '../types/bible-book.type.js';

const BY_OSIS = new Map(BOOKS.map((book) => [book.osis, book]));

export function findBook(osis: string): BibleBook | undefined {
    return BY_OSIS.get(osis.toUpperCase());
}
