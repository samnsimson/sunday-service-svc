import { Injectable } from '@nestjs/common';
import { html, type Mailable, type MailContent } from '@nestjs/mail';

export interface OtpMailData {
    code: string;
    ttlMinutes: number;
}

@Injectable()
export class OtpMail implements Mailable<OtpMailData> {
    render({ code, ttlMinutes }: OtpMailData): MailContent {
        return {
            subject: `${code} is your Selah sign-in code`,
            text: [
                'Welcome back to Selah.',
                '',
                `Your sign-in code is: ${code}`,
                '',
                `It works for ${ttlMinutes} minutes. If you didn't ask for it, you can ignore this email.`,
            ].join('\n'),
            html: html`<!doctype html>
                <html>
                    <body
                        style="margin:0;padding:32px 16px;background:#f6f3ee;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#2b2622;"
                    >
                        <div style="max-width:420px;margin:0 auto;background:#ffffff;border-radius:16px;padding:32px 28px;text-align:center;">
                            <p style="margin:0 0 8px;font-size:16px;">Welcome back to Selah.</p>
                            <p style="margin:0 0 24px;font-size:15px;color:#6b625a;">Here is your sign-in code:</p>
                            <p
                                style="margin:0 0 24px;font-size:40px;font-weight:700;letter-spacing:10px;font-family:'SF Mono',Menlo,Consolas,monospace;user-select:all;"
                            >
                                ${code}
                            </p>
                            <p style="margin:0;font-size:13px;color:#8a8178;">
                                It works for ${ttlMinutes} minutes. If you didn't ask for it, you can ignore this email.
                            </p>
                        </div>
                    </body>
                </html>`,
        };
    }
}
