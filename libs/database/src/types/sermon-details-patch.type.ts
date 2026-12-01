import type { SermonEntity } from '../entities/sermon.entity.js';

export type SermonDetailsPatch = Partial<Pick<SermonEntity, 'title' | 'preacher' | 'church' | 'series' | 'sermonStartMs' | 'sermonEndMs'>>;
