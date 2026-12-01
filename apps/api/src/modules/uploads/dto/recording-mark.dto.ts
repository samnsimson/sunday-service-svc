import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { Trim } from '../../../common/decorators/trim.decorator.js';

export class RecordingMarkDto {
    @ApiProperty({ minimum: 0 })
    @IsInt()
    @Min(0)
    @Max(24 * 60 * 60 * 1000)
    atMs: number;

    @ApiPropertyOptional({ type: String, nullable: true, maxLength: 500 })
    @Trim()
    @IsOptional()
    @IsString()
    @MaxLength(500)
    note?: string | null;
}
