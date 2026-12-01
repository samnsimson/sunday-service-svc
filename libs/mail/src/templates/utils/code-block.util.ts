import { html, type SafeHtml } from '@nestjs/mail';
import type { CodeEmailParts } from '../types/code-email-parts.type.js';
import { layout } from './layout.util.js';

export function codeBlock({ greeting, prompt, code, ttlMinutes, ignoreNote }: CodeEmailParts): SafeHtml {
    return layout(html`
        <p style="margin:0 0 8px;font-size:16px;">${greeting}</p>
        <p style="margin:0 0 24px;font-size:15px;color:#6b625a;">${prompt}</p>
        <p style="margin:0 0 24px;font-size:40px;font-weight:700;letter-spacing:10px;font-family:'SF Mono',Menlo,Consolas,monospace;user-select:all;">
            ${code}
        </p>
        <p style="margin:0;font-size:13px;color:#8a8178;">It works for ${ttlMinutes} minutes. ${ignoreNote}</p>
    `);
}
