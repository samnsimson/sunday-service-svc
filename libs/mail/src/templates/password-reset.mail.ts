import { Injectable } from '@nestjs/common';
import type { Mailable, MailContent } from '@nestjs/mail';
import type { CodeEmailParts } from './types/code-email-parts.type.js';
import type { CodeMailData } from './types/code-mail-data.type.js';
import { codeBlock } from './utils/code-block.util.js';
import { codeText } from './utils/code-text.util.js';

@Injectable()
export class PasswordResetMail implements Mailable<CodeMailData> {
    render({ code, ttlMinutes }: CodeMailData): MailContent {
        const parts: CodeEmailParts = {
            greeting: 'Reset your Selah password.',
            prompt: 'Enter this code in the app to choose a new password:',
            code,
            ttlMinutes,
            ignoreNote: "If you didn't ask to reset it, you can ignore this email. Your password won't change.",
        };
        return { subject: `${code} is your Selah password reset code`, text: codeText(parts), html: codeBlock(parts) };
    }
}
