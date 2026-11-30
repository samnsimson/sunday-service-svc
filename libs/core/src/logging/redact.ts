/**
 * Keys whose values must never reach logs or Observe: tokens, OTP codes,
 * presigned URLs, transcript text and storage keys (they contain user ids).
 * Compared case-insensitively, ignoring `-` and `_`.
 */
export const SENSITIVE_KEYS = [
    'authorization',
    'cookie',
    'accessToken',
    'refreshToken',
    'identityToken',
    'idToken',
    'rawNonce',
    'code',
    'otp',
    'codeHash',
    'tokenHash',
    'secret',
    'password',
    'uploadUrl',
    'audioUrl',
    'url',
    'transcript',
    'text',
    'audioKey',
    'storageKey',
    'expoPushToken',
] as const;

/** The subset handed to Observe's own redaction (it already masks names ending in token/secret/key). */
export const OBSERVE_REDACTION_KEYS = ['code', 'otp', 'codeHash', 'rawNonce', 'uploadUrl', 'audioUrl', 'transcript', 'audioKey', 'storageKey'];

export const REDACTED = '[REDACTED]';

const normalise = (key: string) => key.toLowerCase().replace(/[-_]/g, '');
const SENSITIVE = new Set(SENSITIVE_KEYS.map(normalise));

export function isSensitiveKey(key: string): boolean {
    return SENSITIVE.has(normalise(key));
}

/** Deep copy of `value` with sensitive keys masked. Safe on cycles. */
export function redact<T>(value: T, seen = new WeakSet<object>()): T {
    if (value === null || typeof value !== 'object') return value;
    if (seen.has(value)) return '[Circular]' as T;
    seen.add(value);
    if (Array.isArray(value)) return value.map((item) => redact(item, seen)) as T;
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) {
        out[key] = isSensitiveKey(key) ? REDACTED : redact(item, seen);
    }
    return out as T;
}

/** `jane.doe@example.com` → `j***@example.com`, for log lines that need some hint of who. */
export function maskEmail(email: string): string {
    const at = email.indexOf('@');
    if (at <= 0) return REDACTED;
    return `${email[0]}***${email.slice(at)}`;
}
