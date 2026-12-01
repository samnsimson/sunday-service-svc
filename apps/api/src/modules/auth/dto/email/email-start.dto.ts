import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, MaxLength } from 'class-validator';
import { NormalizeEmail } from '../../../../common/decorators/normalize-email.decorator.js';

export class EmailStartDto {
    @ApiProperty({ format: 'email', maxLength: 254, example: 'jane@example.com' })
    @NormalizeEmail()
    @IsEmail()
    @MaxLength(254)
    email: string;
}
