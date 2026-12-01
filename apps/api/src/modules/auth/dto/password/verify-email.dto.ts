import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';
import { PASSWORD_MAX_LENGTH } from '../../constants/password-max-length.constant.js';
import { EmailVerifyDto } from '../email/email-verify.dto.js';

export class VerifyEmailDto extends EmailVerifyDto {
    @ApiProperty({ maxLength: PASSWORD_MAX_LENGTH, format: 'password', description: 'The password chosen at sign-up' })
    @IsString()
    @MinLength(1)
    @MaxLength(PASSWORD_MAX_LENGTH)
    password: string;
}
