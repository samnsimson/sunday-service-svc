import { ProcessSermonJobSchema, processSermonJobId } from './queues.js';

describe('ProcessSermonJobSchema', () => {
    const sermonId = '6f1c9a52-6a8b-4c39-9c3f-1f2a3b4c5d6e';

    it('accepts a sermon id with an optional known step', () => {
        expect(ProcessSermonJobSchema.parse({ sermonId })).toEqual({ sermonId });
        expect(ProcessSermonJobSchema.parse({ sermonId, fromStep: 'transcribe' }).fromStep).toBe('transcribe');
    });

    it('rejects unknown steps and non-uuid ids', () => {
        expect(ProcessSermonJobSchema.safeParse({ sermonId, fromStep: 'dance' }).success).toBe(false);
        expect(ProcessSermonJobSchema.safeParse({ sermonId: '42' }).success).toBe(false);
    });

    it('builds the dedupe job id', () => {
        expect(processSermonJobId(sermonId, 2)).toBe(`${sermonId}:2`);
    });
});
