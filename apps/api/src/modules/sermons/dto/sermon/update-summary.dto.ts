import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';
import { Trim } from '../../../../common/decorators/trim.decorator.js';

export class UpdateSummaryDto {
    @ApiProperty({ minLength: 1, maxLength: 2000 })
    @Trim()
    @IsString()
    @MinLength(1)
    @MaxLength(2000)
    summary: string;
}
