import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsInt, Max, Min, ValidateNested } from 'class-validator';
import { RecordingMarkDto } from './recording-mark.dto.js';

export class FinishRecordingDto {
    @ApiProperty({ minimum: 1 })
    @IsInt()
    @Min(1)
    @Max(24 * 60 * 60 * 1000)
    durationMs: number;

    @ApiProperty({ type: () => [RecordingMarkDto], maxItems: 200, description: 'Moments the user tapped while recording' })
    @IsArray()
    @ArrayMaxSize(200)
    @ValidateNested({ each: true })
    @Type(() => RecordingMarkDto)
    marks: RecordingMarkDto[];
}
