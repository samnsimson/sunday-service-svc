import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { InMemoryMailTransport, LogMailTransport, type MailTransport, MailModule as NestMailModule, PostmarkTransport, ResendTransport } from '@nestjs/mail';
import { type AppConfig, authConfig, mailConfig } from '@app/core';
import { OtpMail } from './otp.mail.js';
import { OtpMailer } from './otp-mailer.service.js';

function createTransport({ transport, providerApiKey }: AppConfig['mailConfig']): MailTransport {
    switch (transport) {
        case 'resend':
            return new ResendTransport({ apiKey: providerApiKey! });
        case 'postmark':
            return new PostmarkTransport({ serverToken: providerApiKey! });
        case 'memory':
            return new InMemoryMailTransport();
        case 'log':
            return new LogMailTransport({ body: false });
    }
}

@Module({
    imports: [
        ConfigModule.forFeature(mailConfig),
        ConfigModule.forFeature(authConfig),
        NestMailModule.forRootAsync({
            imports: [ConfigModule.forFeature(mailConfig)],
            inject: [ConfigService],
            useFactory: (config: ConfigService<AppConfig, true>) => {
                const mail = config.get('mailConfig', { infer: true });
                return { from: mail.from, transport: createTransport(mail), retry: 2 };
            },
        }),
    ],
    providers: [OtpMail, OtpMailer],
    exports: [OtpMailer],
})
export class MailModule {}
