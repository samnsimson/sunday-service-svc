import { IsEmail, IsOptional, IsString, IsUUID } from 'class-validator';

export class WelcomeMailJobDto {
    @IsUUID()
    userId: string;

    @IsEmail()
    email: string;

    @IsOptional()
    @IsString()
    displayName?: string | null;
}
