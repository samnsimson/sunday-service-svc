import type { SermonEntity } from '../entities/sermon.entity.js';

export interface LibraryRow {
    sermon: SermonEntity;
    pointCount: number;
    verseCount: number;
    hasHighlights: boolean;
    snippet: string | null;
}
