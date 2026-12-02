import type { BibleTranslation } from '../types/bible-translation.type.js';
import type { BibleBook } from '../types/bible-book.type.js';

export const BIBLE_DATA_URLS: Record<BibleTranslation, URL> = {
    KJV: new URL('../data/kjv.json', import.meta.url),
    WEB: new URL('../data/web.json', import.meta.url),
};

const ORDINALS: Record<number, string[]> = {
    1: ['1', '1st', 'first', 'i'],
    2: ['2', '2nd', 'second', 'ii'],
    3: ['3', '3rd', 'third', 'iii'],
};

function book(osis: string, name: string, chapters: number, aliases: string[] = [], refName = name): BibleBook {
    return { osis, name, refName, chapters, aliases: [name.toLowerCase(), ...aliases] };
}

function numbered(osis: string, n: 1 | 2 | 3, base: string, chapters: number, shortBases: string[] = []): BibleBook {
    const aliases = ORDINALS[n].flatMap((prefix) => [base, ...shortBases].map((b) => `${prefix} ${b.toLowerCase()}`));
    return book(osis, `${n} ${base}`, chapters, aliases);
}

export const BOOKS: readonly BibleBook[] = [
    book('GEN', 'Genesis', 50, ['gen']),
    book('EXO', 'Exodus', 40, ['exod', 'ex']),
    book('LEV', 'Leviticus', 27, ['lev']),
    book('NUM', 'Numbers', 36, ['num']),
    book('DEU', 'Deuteronomy', 34, ['deut', 'dt']),
    book('JOS', 'Joshua', 24, ['josh']),
    book('JDG', 'Judges', 21, ['judg']),
    book('RUT', 'Ruth', 4),
    numbered('1SA', 1, 'Samuel', 31, ['sam']),
    numbered('2SA', 2, 'Samuel', 24, ['sam']),
    numbered('1KI', 1, 'Kings', 22, ['kgs']),
    numbered('2KI', 2, 'Kings', 25, ['kgs']),
    numbered('1CH', 1, 'Chronicles', 29, ['chron', 'chr']),
    numbered('2CH', 2, 'Chronicles', 36, ['chron', 'chr']),
    book('EZR', 'Ezra', 10),
    book('NEH', 'Nehemiah', 13, ['neh']),
    book('EST', 'Esther', 10, ['esth']),
    book('JOB', 'Job', 42),
    book('PSA', 'Psalms', 150, ['psalm', 'ps', 'psa'], 'Psalm'),
    book('PRO', 'Proverbs', 31, ['prov', 'proverb']),
    book('ECC', 'Ecclesiastes', 12, ['eccl', 'eccles', 'qoheleth']),
    book('SNG', 'Song of Solomon', 8, ['song of songs', 'songs', 'song', 'canticles']),
    book('ISA', 'Isaiah', 66, ['isa']),
    book('JER', 'Jeremiah', 52, ['jer']),
    book('LAM', 'Lamentations', 5, ['lam']),
    book('EZK', 'Ezekiel', 48, ['ezek']),
    book('DAN', 'Daniel', 12, ['dan']),
    book('HOS', 'Hosea', 14, ['hos']),
    book('JOL', 'Joel', 3),
    book('AMO', 'Amos', 9),
    book('OBA', 'Obadiah', 1, ['obad']),
    book('JON', 'Jonah', 4),
    book('MIC', 'Micah', 7, ['mic']),
    book('NAM', 'Nahum', 3, ['nah']),
    book('HAB', 'Habakkuk', 3, ['hab']),
    book('ZEP', 'Zephaniah', 3, ['zeph']),
    book('HAG', 'Haggai', 2, ['hag']),
    book('ZEC', 'Zechariah', 14, ['zech']),
    book('MAL', 'Malachi', 4, ['mal']),
    book('MAT', 'Matthew', 28, ['matt', 'mt']),
    book('MRK', 'Mark', 16, ['mk']),
    book('LUK', 'Luke', 24, ['lk']),
    book('JHN', 'John', 21, ['jn']),
    book('ACT', 'Acts', 28, ['acts of the apostles']),
    book('ROM', 'Romans', 16, ['rom']),
    numbered('1CO', 1, 'Corinthians', 16, ['cor']),
    numbered('2CO', 2, 'Corinthians', 13, ['cor']),
    book('GAL', 'Galatians', 6, ['gal']),
    book('EPH', 'Ephesians', 6, ['eph']),
    book('PHP', 'Philippians', 4, ['phil']),
    book('COL', 'Colossians', 4, ['col']),
    numbered('1TH', 1, 'Thessalonians', 5, ['thess']),
    numbered('2TH', 2, 'Thessalonians', 3, ['thess']),
    numbered('1TI', 1, 'Timothy', 6, ['tim']),
    numbered('2TI', 2, 'Timothy', 4, ['tim']),
    book('TIT', 'Titus', 3),
    book('PHM', 'Philemon', 1, ['philem']),
    book('HEB', 'Hebrews', 13, ['heb']),
    book('JAS', 'James', 5, ['jas']),
    numbered('1PE', 1, 'Peter', 5, ['pet']),
    numbered('2PE', 2, 'Peter', 3, ['pet']),
    numbered('1JN', 1, 'John', 5, ['jn']),
    numbered('2JN', 2, 'John', 1, ['jn']),
    numbered('3JN', 3, 'John', 1, ['jn']),
    book('JUD', 'Jude', 1),
    book('REV', 'Revelation', 22, ['rev', 'revelations', 'the revelation']),
];
