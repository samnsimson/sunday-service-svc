import { ApiProperty } from '@nestjs/swagger';

export class VerseOccurrenceDto {
    @ApiProperty({ format: 'uuid' })
    sermonId: string;

    @ApiProperty({ type: String, nullable: true })
    sermonTitle: string | null;

    @ApiProperty({ format: 'date-time' })
    recordedAt: string;

    @ApiProperty({ example: 'JHN.15.1-JHN.15.11' })
    ref: string;

    @ApiProperty({ example: 'John 15:1–11' })
    display: string;

    @ApiProperty({ type: Number, nullable: true })
    startMs: number | null;
}
