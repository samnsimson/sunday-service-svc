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

export const OBSERVE_REDACTION_KEYS = ['code', 'otp', 'codeHash', 'rawNonce', 'uploadUrl', 'audioUrl', 'transcript', 'audioKey', 'storageKey'];

export const REDACTED = '[REDACTED]';

const normalise = (key: string) => key.toLowerCase().replace(/[-_]/g, '');
const SENSITIVE = new Set(SENSITIVE_KEYS.map(normalise));

export function isSensitiveKey(key: string): boolean {
    return SENSITIVE.has(normalise(key));
}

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

export function maskEmail(email: string): string {
    const at = email.indexOf('@');
    if (at <= 0) return REDACTED;
    return `${email[0]}***${email.slice(at)}`;
}
