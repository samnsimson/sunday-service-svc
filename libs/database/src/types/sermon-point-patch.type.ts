import type { SermonPointEntity } from '../entities/sermon-point.entity.js';

export type SermonPointPatch = Partial<Pick<SermonPointEntity, 'text' | 'highlights' | 'verseRefs' | 'editedAt'>>;
