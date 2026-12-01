import { IsEmail, IsOptional, IsString, IsUUID } from 'class-validator';

export class WelcomeMailJob {
    @IsUUID()
    userId: string;

    @IsEmail()
    email: string;

    @IsOptional()
    @IsString()
    displayName?: string | null;
}
