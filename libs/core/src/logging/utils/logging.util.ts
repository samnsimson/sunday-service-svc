import { REDACTED, SENSITIVE_KEYS } from '../constants/logging.constant.js';

const normalise = (key: string) => key.toLowerCase().replace(/[-_]/g, '');
const SENSITIVE = new Set(SENSITIVE_KEYS.map(normalise));

export class LoggingUtils {
    static isSensitiveKey(key: string): boolean {
        return SENSITIVE.has(normalise(key));
    }

    static maskEmail(email: string): string {
        const at = email.indexOf('@');
        if (at <= 0) return REDACTED;
        return `${email[0]}***${email.slice(at)}`;
    }

    static redact<T>(value: T, seen = new WeakSet<object>()): T {
        if (value === null || typeof value !== 'object') return value;
        if (seen.has(value)) return '[Circular]' as T;
        seen.add(value);
        if (Array.isArray(value)) return value.map((item) => LoggingUtils.redact(item, seen)) as T;
        const out: Record<string, unknown> = {};
        for (const [key, item] of Object.entries(value)) {
            out[key] = LoggingUtils.isSensitiveKey(key) ? REDACTED : LoggingUtils.redact(item, seen);
        }
        return out as T;
    }
}
