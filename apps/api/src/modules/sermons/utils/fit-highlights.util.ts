import type { HighlightRange } from '@app/database';

export function fitHighlights(ranges: HighlightRange[], textLength: number): HighlightRange[] {
    return ranges.filter((range) => range.end <= textLength);
}
