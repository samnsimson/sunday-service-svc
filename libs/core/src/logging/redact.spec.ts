import { REDACTED, isSensitiveKey, maskEmail, redact } from './redact.js';

describe('redact', () => {
    it('masks sensitive keys at any depth, whatever their casing', () => {
        const input = {
            email: 'a@b.c',
            refresh_token: 'r',
            nested: { AccessToken: 'a', items: [{ code: '123456', ok: 1 }] },
            headers: { Authorization: 'Bearer x' },
        };
        expect(redact(input)).toEqual({
            email: 'a@b.c',
            refresh_token: REDACTED,
            nested: { AccessToken: REDACTED, items: [{ code: REDACTED, ok: 1 }] },
            headers: { Authorization: REDACTED },
        });
    });

    it('does not mutate the input and survives cycles', () => {
        const input: Record<string, unknown> = { uploadUrl: 'https://s3/x?sig=1' };
        input.self = input;
        const out = redact(input);
        expect(input.uploadUrl).toBe('https://s3/x?sig=1');
        expect(out.uploadUrl).toBe(REDACTED);
        expect(out.self).toBe('[Circular]');
    });

    it('leaves primitives alone', () => {
        expect(redact('plain')).toBe('plain');
        expect(redact(42)).toBe(42);
        expect(redact(null)).toBeNull();
    });

    it('recognises transcript text and storage keys as sensitive', () => {
        expect(isSensitiveKey('transcript')).toBe(true);
        expect(isSensitiveKey('audio_key')).toBe(true);
        expect(isSensitiveKey('sermonId')).toBe(false);
    });
});

describe('maskEmail', () => {
    it('keeps only the first letter and the domain', () => {
        expect(maskEmail('jane.doe@example.com')).toBe('j***@example.com');
        expect(maskEmail('not-an-email')).toBe(REDACTED);
    });
});
