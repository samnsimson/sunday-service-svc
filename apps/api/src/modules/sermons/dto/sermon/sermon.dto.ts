import { ApiProperty } from '@nestjs/swagger';
import { SermonStatus } from '@app/contracts';
import { MarkDto } from '../notes/mark.dto.js';
import { PointDto } from '../notes/point.dto.js';
import { QuoteDto } from '../notes/quote.dto.js';
import { TakeawayDto } from '../notes/takeaway.dto.js';
import { VerseRefDto } from '../notes/verse-ref.dto.js';

export class SermonDto {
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

    @ApiProperty({ type: String, nullable: true })
    failedStep: string | null;

    @ApiProperty({ type: String, nullable: true })
    errorCode: string | null;

    @ApiProperty({ type: String, nullable: true })
    summary: string | null;

    @ApiProperty({ type: String, nullable: true, description: "The AI's original summary" })
    summaryAi: string | null;

    @ApiProperty({ description: 'summary differs from summaryAi' })
    summaryEdited: boolean;

    @ApiProperty({ type: Number, nullable: true })
    sermonStartMs: number | null;

    @ApiProperty({ type: Number, nullable: true })
    sermonEndMs: number | null;

    @ApiProperty({ type: () => [PointDto] })
    points: PointDto[];

    @ApiProperty({ type: () => [VerseRefDto] })
    verses: VerseRefDto[];

    @ApiProperty({ type: () => [QuoteDto] })
    quotes: QuoteDto[];

    @ApiProperty({ type: () => [TakeawayDto] })
    takeaways: TakeawayDto[];

    @ApiProperty({ type: () => [MarkDto] })
    marks: MarkDto[];

    @ApiProperty({ format: 'date-time' })
    createdAt: string;

    @ApiProperty({ format: 'date-time' })
    updatedAt: string;
}
