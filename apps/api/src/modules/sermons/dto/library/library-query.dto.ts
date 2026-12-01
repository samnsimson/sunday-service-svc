import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';
import { PAGE_LIMIT_DEFAULT, PAGE_LIMIT_MAX } from '@app/contracts';
import { Trim } from '../../../../common/decorators/trim.decorator.js';
import { LibraryFilter } from '../../enums/library-filter.enum.js';

export class LibraryQueryDto {
    @ApiPropertyOptional({ minLength: 1, maxLength: 200, description: 'Full-text search over titles, notes, verses and transcripts' })
    @Trim()
    @IsOptional()
    @IsString()
    @MinLength(1)
    @MaxLength(200)
    query?: string;

    @ApiPropertyOptional({ enum: Object.values(LibraryFilter), enumName: 'LibraryFilter', description: 'highlights: only sermons with a highlighted point' })
    @IsOptional()
    @IsIn(Object.values(LibraryFilter))
    filter?: LibraryFilter;

    @ApiPropertyOptional({ description: 'nextCursor from the previous page' })
    @IsOptional()
    @IsString()
    @MaxLength(200)
    cursor?: string;

    @ApiPropertyOptional({ minimum: 1, maximum: PAGE_LIMIT_MAX, default: PAGE_LIMIT_DEFAULT })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(PAGE_LIMIT_MAX)
    limit?: number;
}
