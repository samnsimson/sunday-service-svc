import { Injectable } from '@nestjs/common';
import type { Mailable, MailTemplateContent } from '@nestjs/mail';
import type { CodeMailData } from './types/code-mail-data.type.js';

@Injectable()
export class VerifyEmailMail implements Mailable<CodeMailData> {
    render(data: CodeMailData): MailTemplateContent {
        return { subject: `${data.code} is your Selah verification code`, template: 'verify-email', context: data };
    }
}
