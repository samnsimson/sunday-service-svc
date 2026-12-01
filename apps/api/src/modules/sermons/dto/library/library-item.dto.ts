import { ApiProperty } from '@nestjs/swagger';
import { SermonStatus } from '@app/contracts';

export class LibraryItemDto {
    @ApiProperty({ format: 'uuid' })
    id: string;

    @ApiProperty({ type: String, nullable: true })
    title: string | null;

    @ApiProperty({ type: String, nullable: true })
    preacher: string | null;

    @ApiProperty({ type: String, nullable: true })
    church: string | null;

    @ApiProperty({ type: String, nullable: true })
    series: string | null;

    @ApiProperty({ type: String, nullable: true })
    mainPassage: string | null;

    @ApiProperty({ format: 'date-time' })
    recordedAt: string;

    @ApiProperty({ type: Number, nullable: true })
    durationMs: number | null;

    @ApiProperty({ enum: Object.values(SermonStatus), enumName: 'SermonStatus' })
    status: SermonStatus;

    @ApiProperty()
    pointCount: number;

    @ApiProperty()
    verseCount: number;

    @ApiProperty({ description: 'At least one key point has a highlight' })
    hasHighlights: boolean;

    @ApiProperty({ type: String, nullable: true, description: 'Matching excerpt with <mark></mark> around the hits; only when searching' })
    snippet: string | null;
}
