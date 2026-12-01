import { ApiProperty } from '@nestjs/swagger';

export class AudioUrlDto {
    @ApiProperty({ description: 'Presigned GET for the merged recording' })
    url: string;

    @ApiProperty({ format: 'date-time' })
    expiresAt: string;

    @ApiProperty({ type: Number, nullable: true })
    startMs: number | null;
}
