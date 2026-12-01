import { Injectable } from '@nestjs/common';
import type { Mailable, MailContent } from '@nestjs/mail';
import type { CodeEmailParts } from './types/code-email-parts.type.js';
import type { CodeMailData } from './types/code-mail-data.type.js';
import { codeBlock } from './utils/code-block.util.js';
import { codeText } from './utils/code-text.util.js';

@Injectable()
export class SignInCodeMail implements Mailable<CodeMailData> {
    render({ code, ttlMinutes }: CodeMailData): MailContent {
        const parts: CodeEmailParts = {
            greeting: 'Welcome back to Selah.',
            prompt: 'Here is your sign-in code:',
            code,
            ttlMinutes,
            ignoreNote: "If you didn't ask for it, you can ignore this email.",
        };
        return { subject: `${code} is your Selah sign-in code`, text: codeText(parts), html: codeBlock(parts) };
    }
}
