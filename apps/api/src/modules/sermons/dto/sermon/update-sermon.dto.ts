import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';
import { Trim } from '../../../../common/decorators/trim.decorator.js';

const MAX_MS = 24 * 60 * 60 * 1000;

export class UpdateSermonDto {
    @ApiPropertyOptional({ type: String, nullable: true, minLength: 1, maxLength: 120 })
    @Trim()
    @IsOptional()
    @IsString()
    @MinLength(1)
    @MaxLength(120)
    title?: string | null;

    @ApiPropertyOptional({ type: String, nullable: true, minLength: 1, maxLength: 120 })
    @Trim()
    @IsOptional()
    @IsString()
    @MinLength(1)
    @MaxLength(120)
    preacher?: string | null;

    @ApiPropertyOptional({ type: String, nullable: true, minLength: 1, maxLength: 120 })
    @Trim()
    @IsOptional()
    @IsString()
    @MinLength(1)
    @MaxLength(120)
    church?: string | null;

    @ApiPropertyOptional({ type: String, nullable: true, minLength: 1, maxLength: 120 })
    @Trim()
    @IsOptional()
    @IsString()
    @MinLength(1)
    @MaxLength(120)
    series?: string | null;

    @ApiPropertyOptional({ type: Number, nullable: true, minimum: 0, description: 'Where the sermon itself starts in the recording' })
    @IsOptional()
    @IsInt()
    @Min(0)
    @Max(MAX_MS)
    sermonStartMs?: number | null;

    @ApiPropertyOptional({ type: Number, nullable: true, minimum: 0, description: 'Where the sermon itself ends in the recording' })
    @IsOptional()
    @IsInt()
    @Min(0)
    @Max(MAX_MS)
    sermonEndMs?: number | null;
}
