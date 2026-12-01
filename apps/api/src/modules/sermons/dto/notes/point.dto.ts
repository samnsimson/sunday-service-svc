import { ApiProperty } from '@nestjs/swagger';
import { HighlightRangeDto } from './highlight-range.dto.js';

export class PointDto {
    @ApiProperty({ format: 'uuid' })
    id: string;

    @ApiProperty({ description: '1-based order in the sermon' })
    position: number;

    @ApiProperty()
    text: string;

    @ApiProperty({ type: String, nullable: true, description: "The AI's original wording; null for the user's own points" })
    aiText: string | null;

    @ApiProperty({ type: () => [HighlightRangeDto] })
    highlights: HighlightRangeDto[];

    @ApiProperty({ type: Number, nullable: true })
    startMs: number | null;

    @ApiProperty({ type: [String], example: ['JHN.15.5'] })
    verseRefs: string[];

    @ApiProperty({ type: String, nullable: true, format: 'date-time', description: 'Set while the text differs from aiText' })
    editedAt: string | null;
}
