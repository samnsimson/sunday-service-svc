import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsString, MaxLength, MinLength, ValidateIf, ValidateNested } from 'class-validator';
import { Trim } from '../../../../common/decorators/trim.decorator.js';
import { HighlightRangeDto } from '../notes/highlight-range.dto.js';

const isSent = (_: object, value: unknown) => value !== undefined;

export class UpdatePointDto {
    @ApiPropertyOptional({ minLength: 1, maxLength: 1000 })
    @Trim()
    @ValidateIf(isSent)
    @IsString()
    @MinLength(1)
    @MaxLength(1000)
    text?: string;

    @ApiPropertyOptional({
        type: () => [HighlightRangeDto],
        maxItems: 50,
        description: 'Replaces all highlights. When omitted, ranges past a shortened text are dropped',
    })
    @ValidateIf(isSent)
    @IsArray()
    @ArrayMaxSize(50)
    @ValidateNested({ each: true })
    @Type(() => HighlightRangeDto)
    highlights?: HighlightRangeDto[];

    @ApiPropertyOptional({ type: [String], maxItems: 20, example: ['JHN.15.5'] })
    @ValidateIf(isSent)
    @IsArray()
    @ArrayMaxSize(20)
    @IsString({ each: true })
    @MaxLength(40, { each: true })
    verseRefs?: string[];
}
