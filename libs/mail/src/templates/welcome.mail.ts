import { Injectable } from '@nestjs/common';
import type { Mailable, MailTemplateContent } from '@nestjs/mail';
import type { WelcomeMailData } from './types/welcome-mail-data.type.js';

@Injectable()
export class WelcomeMail implements Mailable<WelcomeMailData> {
    render(data: WelcomeMailData): MailTemplateContent {
        return { subject: 'Welcome to Selah', template: 'welcome', context: data };
    }
}
