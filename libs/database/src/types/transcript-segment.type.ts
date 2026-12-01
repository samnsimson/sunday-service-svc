export interface TranscriptSegment {
    startMs: number;
    endMs: number;
    speaker: string | null;
    text: string;
}
