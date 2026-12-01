import { ApiProperty } from '@nestjs/swagger';
import { Matches } from 'class-validator';
import { NewPassword } from '../../decorators/new-password.decorator.js';
import { EmailStartDto } from '../email/email-start.dto.js';

export class ResetPasswordDto extends EmailStartDto {
    @ApiProperty({ pattern: '^\\d{6}$', example: '042917' })
    @Matches(/^\d{6}$/, { message: 'code must be a 6-digit code' })
    code: string;

    @NewPassword()
    password: string;
}
