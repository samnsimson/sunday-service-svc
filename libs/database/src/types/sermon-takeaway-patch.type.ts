import type { SermonTakeawayEntity } from '../entities/sermon-takeaway.entity.js';

export type SermonTakeawayPatch = Partial<Pick<SermonTakeawayEntity, 'text' | 'done'>>;
