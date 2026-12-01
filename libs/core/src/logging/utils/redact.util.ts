import { REDACTED } from '../constants/redacted.constant.js';
import { isSensitiveKey } from './is-sensitive-key.util.js';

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
