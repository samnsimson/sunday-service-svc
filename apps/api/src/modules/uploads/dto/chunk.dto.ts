import { ApiProperty } from '@nestjs/swagger';

export class ChunkDto {
    @ApiProperty()
    index: number;

    @ApiProperty()
    sizeBytes: number;

    @ApiProperty({ type: String, nullable: true, format: 'date-time' })
    uploadedAt: string | null;
}
