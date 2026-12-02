import { Injectable, Logger, type Type } from '@nestjs/common';
import { type Mailable, Mailer } from '@nestjs/mail';
import { AppConfigService, LoggingUtils } from '@app/core';
import type { CodeMailData } from './templates/types/code-mail-data.type.js';
import { PasswordResetMail, SignInCodeMail, VerifyEmailMail, WelcomeMail } from './templates/index.js';

@Injectable()
export class AccountMailer {
    private readonly logger = new Logger(AccountMailer.name);

    constructor(
        private readonly mailer: Mailer,
        private readonly configService: AppConfigService,
    ) {}

    sendSignInCode(email: string, code: string): Promise<void> {
        return this.sendCode(SignInCodeMail, 'sign-in', email, code);
    }

    sendVerificationCode(email: string, code: string): Promise<void> {
        return this.sendCode(VerifyEmailMail, 'verification', email, code);
    }

    sendPasswordResetCode(email: string, code: string): Promise<void> {
        return this.sendCode(PasswordResetMail, 'password reset', email, code);
    }

    async sendWelcome(email: string, displayName: string | null): Promise<void> {
        await this.mailer.send(WelcomeMail, { to: email, data: { displayName } });
    }

    private async sendCode(mail: Type<Mailable<CodeMailData>>, label: string, email: string, code: string): Promise<void> {
        const ttlMinutes = this.configService.get('authConfig.otpTtlMinutes');
        await this.mailer.send(mail, { to: email, data: { code, ttlMinutes } });
        if (this.configService.get('appConfig.isDevelopment')) {
            this.logger.log(`[dev] ${label} code for ${LoggingUtils.maskEmail(email)}: ${code}`);
        }
    }
}
