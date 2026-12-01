import { SENSITIVE_KEYS } from '../constants/sensitive-keys.constant.js';

const normalise = (key: string) => key.toLowerCase().replace(/[-_]/g, '');
const SENSITIVE = new Set(SENSITIVE_KEYS.map(normalise));

export function isSensitiveKey(key: string): boolean {
    return SENSITIVE.has(normalise(key));
}
