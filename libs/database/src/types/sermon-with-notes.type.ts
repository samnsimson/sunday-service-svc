import type { SermonMarkEntity } from '../entities/sermon-mark.entity.js';
import type { SermonPointEntity } from '../entities/sermon-point.entity.js';
import type { SermonQuoteEntity } from '../entities/sermon-quote.entity.js';
import type { SermonTakeawayEntity } from '../entities/sermon-takeaway.entity.js';
import type { SermonVerseEntity } from '../entities/sermon-verse.entity.js';
import type { SermonEntity } from '../entities/sermon.entity.js';

export interface SermonWithNotes {
    sermon: SermonEntity;
    points: SermonPointEntity[];
    verses: SermonVerseEntity[];
    quotes: SermonQuoteEntity[];
    takeaways: SermonTakeawayEntity[];
    marks: SermonMarkEntity[];
}
