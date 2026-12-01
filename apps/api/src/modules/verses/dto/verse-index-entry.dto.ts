import { ApiProperty } from '@nestjs/swagger';

export class VerseIndexEntryDto {
    @ApiProperty({ example: 'JHN', description: 'Book code' })
    book: string;

    @ApiProperty({ example: 15 })
    chapter: number;

    @ApiProperty({ example: 'John 15' })
    display: string;

    @ApiProperty({ description: 'How many of your sermons reference this chapter' })
    sermonCount: number;
}
