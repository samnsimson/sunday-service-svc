import { ApiProperty } from '@nestjs/swagger';

export class VerseRefDto {
    @ApiProperty({ format: 'uuid' })
    id: string;

    @ApiProperty({ example: 'GAL.5.22-GAL.5.23' })
    ref: string;

    @ApiProperty({ example: 'Galatians 5:22–23' })
    display: string;

    @ApiProperty({ type: Number, nullable: true })
    startMs: number | null;

    @ApiProperty({ type: Number, nullable: true })
    endMs: number | null;
}
