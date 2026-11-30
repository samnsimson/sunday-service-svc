import { Injectable } from '@nestjs/common';
import type { Mailable, MailContent } from '@nestjs/mail';
import { codeBlock, type CodeEmailParts, type CodeMailData, codeText } from './layout.js';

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
