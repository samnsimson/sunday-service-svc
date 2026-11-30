import { IsEmail, IsISO8601, Matches } from 'class-validator';

export const MAIL_QUEUE = 'mail';
export const SEND_OTP_MAIL_JOB = 'send-otp';

export class SendOtpMailJob {
    @IsEmail()
    email: string;

    @Matches(/^\d{6}$/)
    code: string;

    @IsISO8601()
    expiresAt: string;
}
