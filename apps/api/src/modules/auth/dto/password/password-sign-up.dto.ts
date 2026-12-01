import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { Trim } from '../../../../common/decorators/trim.decorator.js';
import { NewPassword } from '../../decorators/new-password.decorator.js';
import { EmailStartDto } from '../email/email-start.dto.js';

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
