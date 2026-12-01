import { ApiProperty } from '@nestjs/swagger';

export class TranscriptSegmentDto {
    @ApiProperty()
    startMs: number;

    @ApiProperty()
    endMs: number;

    @ApiProperty({ type: String, nullable: true })
    speaker: string | null;

    @ApiProperty()
    text: string;
}
