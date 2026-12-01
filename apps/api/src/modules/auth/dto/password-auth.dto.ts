import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { NormalizeEmail, Trim } from '../../../common/validation/transforms.js';
import { EmailStartDto, EmailVerifyDto } from './email-sign-in.dto.js';

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

const NewPassword = () => (target: object, key: string) => {
    ApiProperty({ minLength: PASSWORD_MIN_LENGTH, maxLength: PASSWORD_MAX_LENGTH, format: 'password' })(target, key);
    IsString()(target, key);
    MinLength(PASSWORD_MIN_LENGTH, { message: `password must be at least ${PASSWORD_MIN_LENGTH} characters` })(target, key);
    MaxLength(PASSWORD_MAX_LENGTH)(target, key);
};

export class PasswordSignUpDto extends EmailStartDto {
    @NewPassword()
    password: string;

    @ApiPropertyOptional({ minLength: 1, maxLength: 80 })
    @Trim()
    @IsOptional()
    @IsString()
    @MinLength(1)
    @MaxLength(80)
    displayName?: string;
}

export class PasswordSignInDto {
    @ApiProperty({ format: 'email', maxLength: 254, example: 'jane@example.com' })
    @NormalizeEmail()
    @IsEmail()
    @MaxLength(254)
    email: string;

    @ApiProperty({ maxLength: PASSWORD_MAX_LENGTH, format: 'password' })
    @IsString()
    @MinLength(1)
    @MaxLength(PASSWORD_MAX_LENGTH)
    password: string;
}

export class VerifyEmailDto extends EmailVerifyDto {
    @ApiProperty({ maxLength: PASSWORD_MAX_LENGTH, format: 'password', description: 'The password chosen at sign-up' })
    @IsString()
    @MinLength(1)
    @MaxLength(PASSWORD_MAX_LENGTH)
    password: string;
}

export class ResendVerificationDto extends EmailStartDto {}

export class ForgotPasswordDto extends EmailStartDto {}

export class ResetPasswordDto extends EmailStartDto {
    @ApiProperty({ pattern: '^\\d{6}$', example: '042917' })
    @Matches(/^\d{6}$/, { message: 'code must be a 6-digit code' })
    code: string;

    @NewPassword()
    password: string;
}
