import type { SermonPointEntity } from '../entities/sermon-point.entity.js';

export type NewSermonPoint = Pick<SermonPointEntity, 'text' | 'aiText' | 'highlights' | 'verseRefs' | 'startMs'>;
