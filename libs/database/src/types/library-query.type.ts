import type { LibraryCursor } from './library-cursor.type.js';

export interface LibraryQuery {
    search: string | null;
    highlightsOnly: boolean;
    cursor: LibraryCursor | null;
    limit: number;
}
