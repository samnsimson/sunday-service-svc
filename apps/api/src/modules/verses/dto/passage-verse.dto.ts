import { ApiProperty } from '@nestjs/swagger';

export class PassageVerseDto {
    @ApiProperty()
    chapter: number;

    @ApiProperty()
    verse: number;

    @ApiProperty()
    text: string;
}
