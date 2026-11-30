import { html, type SafeHtml } from '@nestjs/mail';

export function layout(content: SafeHtml): SafeHtml {
    return html`<!doctype html>
        <html>
            <body
                style="margin:0;padding:32px 16px;background:#f6f3ee;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#2b2622;"
            >
                <div style="max-width:420px;margin:0 auto;background:#ffffff;border-radius:16px;padding:32px 28px;text-align:center;">${content}</div>
            </body>
        </html>`;
}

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

export function codeText({ greeting, prompt, code, ttlMinutes, ignoreNote }: CodeEmailParts): string {
    return [greeting, '', `${prompt} ${code}`, '', `It works for ${ttlMinutes} minutes. ${ignoreNote}`].join('\n');
}

export interface CodeEmailParts {
    greeting: string;
    prompt: string;
    code: string;
    ttlMinutes: number;
    ignoreNote: string;
}

export interface CodeMailData {
    code: string;
    ttlMinutes: number;
}
