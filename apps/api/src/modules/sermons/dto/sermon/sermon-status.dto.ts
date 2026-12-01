import { ApiProperty } from '@nestjs/swagger';
import { SermonStatus } from '@app/contracts';

export class SermonStatusDto {
    @ApiProperty({ enum: Object.values(SermonStatus), enumName: 'SermonStatus' })
    status: SermonStatus;

    @ApiProperty({ type: String, nullable: true, description: 'Set when status is failed' })
    failedStep: string | null;

    @ApiProperty({ type: String, nullable: true, description: 'Set when status is failed, e.g. UPLOAD_ABANDONED' })
    errorCode: string | null;

    @ApiProperty({ type: Number, nullable: true, description: 'Set once the notes are ready' })
    versesFound: number | null;
}
