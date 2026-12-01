import { ApiProperty } from '@nestjs/swagger';
import { LibraryItemDto } from './library-item.dto.js';

export class LibraryPageDto {
    @ApiProperty({ type: () => [LibraryItemDto] })
    items: LibraryItemDto[];

    @ApiProperty({ type: String, nullable: true, description: 'Pass as cursor to get the next page; null on the last page' })
    nextCursor: string | null;
}
