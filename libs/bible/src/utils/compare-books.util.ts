import { BOOKS } from '../constants/books.constant.js';

const ORDER = new Map(BOOKS.map((book, index) => [book.osis, index]));

export function compareBooks(a: string, b: string): number {
    return (ORDER.get(a) ?? Number.MAX_SAFE_INTEGER) - (ORDER.get(b) ?? Number.MAX_SAFE_INTEGER);
}
