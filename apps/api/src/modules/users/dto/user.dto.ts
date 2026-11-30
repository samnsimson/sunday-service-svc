import { ApiProperty } from '@nestjs/swagger';
import { Translation } from '@app/contracts';

export class UserDto {
    @ApiProperty({ format: 'uuid' })
    id: string;

    @ApiProperty({ type: String, nullable: true, format: 'email' })
    email: string | null;

    @ApiProperty({ type: String, nullable: true, format: 'date-time' })
    emailVerifiedAt: string | null;

    @ApiProperty({ type: String, nullable: true })
    displayName: string | null;

    @ApiProperty({ type: String, nullable: true })
    church: string | null;

    @ApiProperty({ type: String, nullable: true })
    defaultPreacher: string | null;

    @ApiProperty({ enum: Object.values(Translation), enumName: 'Translation' })
    translation: Translation;

    @ApiProperty()
    deleteAudioAfterReady: boolean;

    @ApiProperty({ format: 'date-time' })
    createdAt: string;
}
