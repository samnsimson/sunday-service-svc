import { formatOsisRef, parseOsisRef } from '@app/bible';
import { invalidField } from '../../../common/utils/invalid-field.util.js';

export function normalizeVerseRefs(refs: string[]): string[] {
    const normalized = refs.map((ref, i) => {
        const parsed = parseOsisRef(ref);
        if (!parsed) throw invalidField(`verseRefs.${i}`, `"${ref}" is not a known reference like JHN.15.5 or GAL.5.22-GAL.5.23`);
        return formatOsisRef(parsed);
    });
    return [...new Set(normalized)];
}
