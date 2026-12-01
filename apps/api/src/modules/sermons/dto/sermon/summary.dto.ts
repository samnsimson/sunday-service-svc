import { ApiProperty } from '@nestjs/swagger';

export class SummaryDto {
    @ApiProperty({ type: String, nullable: true })
    summary: string | null;

    @ApiProperty({ type: String, nullable: true })
    summaryAi: string | null;

    @ApiProperty({ description: 'summary differs from summaryAi' })
    edited: boolean;
}
