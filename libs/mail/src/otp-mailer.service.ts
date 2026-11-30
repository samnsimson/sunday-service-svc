import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Mailer } from '@nestjs/mail';
import { type AppConfig, maskEmail } from '@app/core';
import { OtpMail } from './otp.mail.js';

@Injectable()
export class OtpMailer {
    private readonly logger = new Logger(OtpMailer.name);

    constructor(
        private readonly mailer: Mailer,
        private readonly config: ConfigService<AppConfig, true>,
    ) {}

    async send(email: string, code: string): Promise<void> {
        const ttlMinutes = this.config.get('authConfig.otpTtlMinutes', { infer: true });
        await this.mailer.send(OtpMail, { to: email, data: { code, ttlMinutes } });
        if (this.config.get('appConfig.isDevelopment', { infer: true })) {
            this.logger.log(`[dev] sign-in code for ${maskEmail(email)}: ${code}`);
        }
    }
}
