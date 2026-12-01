import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
import { NormalizeEmail } from '../../../../common/decorators/normalize-email.decorator.js';
import { PASSWORD_MAX_LENGTH } from '../../constants/password-max-length.constant.js';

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
