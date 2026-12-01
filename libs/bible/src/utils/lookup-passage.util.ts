import { readFile } from 'node:fs/promises';
import { BIBLE_DATA_URLS } from '../constants/bible-data-urls.constant.js';
import type { BibleTranslation } from '../types/bible-translation.type.js';
import type { BibleVerse } from '../types/bible-verse.type.js';
import type { VerseRef } from '../types/verse-ref.type.js';

type BibleText = Record<string, string[][]>;

const loaded = new Map<BibleTranslation, Promise<BibleText>>();

function load(translation: BibleTranslation): Promise<BibleText> {
    let text = loaded.get(translation);
    if (!text) {
        text = readFile(BIBLE_DATA_URLS[translation], 'utf8').then((json) => JSON.parse(json) as BibleText);
        text.catch(() => loaded.delete(translation));
        loaded.set(translation, text);
    }
    return text;
}

export async function lookupPassage(translation: BibleTranslation, ref: VerseRef): Promise<BibleVerse[] | null> {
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
