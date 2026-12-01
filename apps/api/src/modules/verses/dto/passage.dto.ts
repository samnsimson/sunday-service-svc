import { ApiProperty } from '@nestjs/swagger';
import { Translation } from '@app/contracts';
import { PassageVerseDto } from './passage-verse.dto.js';

export class PassageDto {
    @ApiProperty({ enum: Object.values(Translation), enumName: 'Translation' })
    translation: Translation;

    @ApiProperty({ example: 'JHN.15.5' })
    ref: string;

    @ApiProperty({ example: 'John 15:5' })
    display: string;

    @ApiProperty({ type: () => [PassageVerseDto] })
    verses: PassageVerseDto[];
}
