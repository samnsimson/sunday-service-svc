import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class AudioUrlQueryDto {
    @ApiPropertyOptional({ minimum: 0, description: 'Where the player should start, echoed back for clips' })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(0)
    @Max(24 * 60 * 60 * 1000)
    startMs?: number;
}
