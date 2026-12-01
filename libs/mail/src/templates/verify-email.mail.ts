import { Injectable } from '@nestjs/common';
import type { Mailable, MailContent } from '@nestjs/mail';
import type { CodeEmailParts } from './types/code-email-parts.type.js';
import type { CodeMailData } from './types/code-mail-data.type.js';
import { codeBlock } from './utils/code-block.util.js';
import { codeText } from './utils/code-text.util.js';

@Injectable()
export class VerifyEmailMail implements Mailable<CodeMailData> {
    render({ code, ttlMinutes }: CodeMailData): MailContent {
        const parts: CodeEmailParts = {
            greeting: 'Thanks for joining Selah.',
            prompt: 'Enter this code in the app to confirm your email:',
            code,
            ttlMinutes,
            ignoreNote: "If you didn't create an account, you can ignore this email.",
        };
        return { subject: `${code} is your Selah verification code`, text: codeText(parts), html: codeBlock(parts) };
    }
}
