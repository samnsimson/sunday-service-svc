import { IsEmail, IsISO8601, Matches } from 'class-validator';

export class CodeMailJobDto {
    @IsEmail()
    email: string;

    @Matches(/^\d{6}$/)
    code: string;

    @IsISO8601()
    expiresAt: string;
}
