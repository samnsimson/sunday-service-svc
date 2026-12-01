export interface VerseOccurrenceRow {
    sermonId: string;
    sermonTitle: string | null;
    recordedAt: Date;
    ref: string;
    display: string;
    startMs: number | null;
}
