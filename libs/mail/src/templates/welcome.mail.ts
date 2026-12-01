import { Injectable } from '@nestjs/common';
import { html, type Mailable, type MailContent } from '@nestjs/mail';
import type { WelcomeMailData } from './types/welcome-mail-data.type.js';
import { layout } from './utils/layout.util.js';

@Injectable()
export class WelcomeMail implements Mailable<WelcomeMailData> {
    render({ displayName }: WelcomeMailData): MailContent {
        const greeting = displayName ? `Welcome to Selah, ${displayName}.` : 'Welcome to Selah.';
        const body = 'Record this Sunday’s sermon and Selah turns it into notes, with the verses and key points ready to look back on.';
        const close = 'We’re glad you’re here.';
        return {
            subject: 'Welcome to Selah',
            text: [greeting, '', body, '', close].join('\n'),
            html: layout(html`
                <p style="margin:0 0 16px;font-size:20px;font-weight:600;">${greeting}</p>
                <p style="margin:0 0 16px;font-size:15px;line-height:1.5;color:#6b625a;">${body}</p>
                <p style="margin:0;font-size:15px;color:#6b625a;">${close}</p>
            `),
        };
    }
}
