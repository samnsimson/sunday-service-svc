import { REDACTED } from '../constants/logging.constant.js';

export function maskEmail(email: string): string {
    const at = email.indexOf('@');
    if (at <= 0) return REDACTED;
    return `${email[0]}***${email.slice(at)}`;
}
