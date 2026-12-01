import { ApiProperty } from '@nestjs/swagger';
import { SermonStatus } from '@app/contracts';

export class SermonRefDto {
    @ApiProperty({ format: 'uuid' })
    id: string;

    @ApiProperty({ enum: Object.values(SermonStatus), enumName: 'SermonStatus' })
    status: SermonStatus;
}
