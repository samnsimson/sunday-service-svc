import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsString, MaxLength, MinLength, ValidateIf } from 'class-validator';
import { Trim } from '../../../../common/decorators/trim.decorator.js';

const isSent = (_: object, value: unknown) => value !== undefined;

export class UpdateTakeawayDto {
    @ApiPropertyOptional()
    @ValidateIf(isSent)
    @IsBoolean()
    done?: boolean;

    @ApiPropertyOptional({ minLength: 1, maxLength: 500 })
    @Trim()
    @ValidateIf(isSent)
    @IsString()
    @MinLength(1)
    @MaxLength(500)
    text?: string;
}
