import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, Matches, MaxLength } from 'class-validator';
import { NormalizeEmail } from '../../../common/validation/transforms.js';

export class EmailStartDto {
    @ApiProperty({ format: 'email', maxLength: 254, example: 'jane@example.com' })
    @NormalizeEmail()
    @IsEmail()
    @MaxLength(254)
    email: string;
}

export class EmailVerifyDto {
    @ApiProperty({ format: 'email', maxLength: 254, example: 'jane@example.com' })
    @NormalizeEmail()
    @IsEmail()
    @MaxLength(254)
    email: string;

    @ApiProperty({ pattern: '^\\d{6}$', example: '042917' })
    @Matches(/^\d{6}$/, { message: 'code must be a 6-digit code' })
    code: string;
}
