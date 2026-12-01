import { ApiProperty } from '@nestjs/swagger';

export class TakeawayDto {
    @ApiProperty({ format: 'uuid' })
    id: string;

    @ApiProperty()
    text: string;

    @ApiProperty()
    done: boolean;

    @ApiProperty()
    position: number;
}
