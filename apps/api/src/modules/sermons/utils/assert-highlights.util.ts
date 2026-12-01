import type { HighlightRange } from '@app/database';
import { invalidField } from '../../../common/utils/invalid-field.util.js';

export function assertHighlights(ranges: HighlightRange[], textLength: number): void {
    const bad = ranges.findIndex(({ start, end }) => start >= end || end > textLength);
    if (bad >= 0) throw invalidField(`highlights.${bad}`, `highlight must satisfy 0 <= start < end <= ${textLength} (the text length)`);
}
