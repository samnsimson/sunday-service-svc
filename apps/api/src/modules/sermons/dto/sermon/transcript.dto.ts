import { ApiProperty } from '@nestjs/swagger';
import { TranscriptSegmentDto } from './transcript-segment.dto.js';

export class TranscriptDto {
    @ApiProperty({ type: () => [TranscriptSegmentDto], description: 'Empty until the sermon is transcribed' })
    segments: TranscriptSegmentDto[];

    @ApiProperty({ type: Number, nullable: true })
    sermonStartMs: number | null;

    @ApiProperty({ type: Number, nullable: true })
    sermonEndMs: number | null;
}
