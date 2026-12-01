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
