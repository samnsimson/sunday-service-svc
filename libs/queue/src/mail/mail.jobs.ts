import { IsEmail, IsISO8601, IsOptional, IsString, IsUUID, Matches } from 'class-validator';

export const MAIL_QUEUE = 'mail';

export const MailJob = {
    SIGN_IN_CODE: 'sign-in-code',
    VERIFY_EMAIL_CODE: 'verify-email-code',
    PASSWORD_RESET_CODE: 'password-reset-code',
    WELCOME: 'welcome',
} as const;
export type MailJob = (typeof MailJob)[keyof typeof MailJob];
export type CodeMailJobName = Exclude<MailJob, typeof MailJob.WELCOME>;

export class CodeMailJob {
    @IsEmail()
    email: string;

    @Matches(/^\d{6}$/)
    code: string;

    @IsISO8601()
    expiresAt: string;
}

export class WelcomeMailJob {
    @IsUUID()
    userId: string;

    @IsEmail()
    email: string;

    @IsOptional()
    @IsString()
    displayName?: string | null;
}
