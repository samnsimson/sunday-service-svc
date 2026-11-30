import { Injectable } from '@nestjs/common';
import type { Mailable, MailContent } from '@nestjs/mail';
import { codeBlock, type CodeEmailParts, type CodeMailData, codeText } from './layout.js';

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
