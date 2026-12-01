import type { BibleTranslation } from '../types/bible-translation.type.js';

export const BIBLE_DATA_URLS: Record<BibleTranslation, URL> = {
    KJV: new URL('../data/kjv.json', import.meta.url),
    WEB: new URL('../data/web.json', import.meta.url),
};
