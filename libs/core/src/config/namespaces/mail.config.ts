import { registerAs } from '@nestjs/config';
import { IsIn, IsNotEmpty, IsOptional, IsString, MinLength, ValidateIf } from 'class-validator';
import { Env } from '../env/env.js';
import { EnvValidationError } from '../env/env-validation.error.js';

// SPEC-GAP: the provider is an open question (Postmark / Resend / SES). Resend and Postmark are
const TRANSPORTS = ['log', 'memory', 'resend', 'postmark'] as const;
type MailTransportName = (typeof TRANSPORTS)[number];
const sendsMail = (transport: MailTransportName) => transport === 'resend' || transport === 'postmark';

class MailEnv {
    @IsOptional()
    @IsString()
    NODE_ENV?: string;

    @IsIn(TRANSPORTS)
    MAIL_TRANSPORT: MailTransportName = 'log';

    @IsString()
    @MinLength(3)
    MAIL_FROM = 'Selah <no-reply@selah.app>';

    @ValidateIf((env: MailEnv) => sendsMail(env.MAIL_TRANSPORT))
    @IsString()
    @IsNotEmpty({ message: 'MAIL_PROVIDER_API_KEY is required when MAIL_TRANSPORT is resend or postmark' })
    MAIL_PROVIDER_API_KEY?: string;
}

export const mailConfig = registerAs('mailConfig', () => {
    const env = Env.parse('mailConfig', MailEnv);
    if (env.NODE_ENV === 'production' && !sendsMail(env.MAIL_TRANSPORT)) {
        throw new EnvValidationError('mailConfig', ['MAIL_TRANSPORT must be a real provider (resend, postmark) in production']);
    }
    return {
        transport: env.MAIL_TRANSPORT,
        from: env.MAIL_FROM,
        providerApiKey: env.MAIL_PROVIDER_API_KEY,
    };
});
