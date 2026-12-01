import { ApiProperty } from '@nestjs/swagger';

export class MarkDto {
    @ApiProperty({ format: 'uuid' })
    id: string;

    @ApiProperty()
    atMs: number;

    @ApiProperty({ type: String, nullable: true })
    note: string | null;
}
