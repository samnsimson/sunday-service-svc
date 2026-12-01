import type { CodeEmailParts } from '../types/code-email-parts.type.js';

export function codeText({ greeting, prompt, code, ttlMinutes, ignoreNote }: CodeEmailParts): string {
    return [greeting, '', `${prompt} ${code}`, '', `It works for ${ttlMinutes} minutes. ${ignoreNote}`].join('\n');
}
