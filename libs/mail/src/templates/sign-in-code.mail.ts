import { Injectable } from '@nestjs/common';
import type { Mailable, MailTemplateContent } from '@nestjs/mail';
import type { CodeMailData } from './types/code-mail-data.type.js';

@Injectable()
export class SignInCodeMail implements Mailable<CodeMailData> {
    render(data: CodeMailData): MailTemplateContent {
        return { subject: `${data.code} is your Selah sign-in code`, template: 'sign-in-code', context: data };
    }
}
