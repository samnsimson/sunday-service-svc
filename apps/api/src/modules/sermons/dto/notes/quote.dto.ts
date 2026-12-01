import { ApiProperty } from '@nestjs/swagger';

export class QuoteDto {
    @ApiProperty({ format: 'uuid' })
    id: string;

    @ApiProperty()
    text: string;

    @ApiProperty({ type: Number, nullable: true })
    startMs: number | null;

    @ApiProperty({ description: 'The user marked this moment while recording' })
    markedByUser: boolean;
}
