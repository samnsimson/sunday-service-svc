import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Max, Min } from 'class-validator';

export class HighlightRangeDto {
    @ApiProperty({ minimum: 0, description: 'First highlighted character (0-based)' })
    @IsInt()
    @Min(0)
    @Max(10_000)
    start: number;

    @ApiProperty({ minimum: 1, description: 'One past the last highlighted character' })
    @IsInt()
    @Min(1)
    @Max(10_000)
    end: number;
}
