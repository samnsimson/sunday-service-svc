import { Controller, Get, Param } from '@nestjs/common';
import { ApiDefaultResponse, ApiParam, ApiTags } from '@nestjs/swagger';
import { ErrorResponseDto } from '@app/core';
import { ApiEndpoint } from '../../../common/decorators/api-endpoint.decorator.js';
import { CurrentUser } from '../../auth/decorators/current-user.decorator.js';
import type { AuthUser } from '../../auth/types/auth-user.type.js';
import { VerseIndexEntryDto } from '../dto/verse-index-entry.dto.js';
import { VerseOccurrenceDto } from '../dto/verse-occurrence.dto.js';
import { VersesService } from '../services/verses.service.js';

@ApiTags('verses')
@ApiDefaultResponse({ description: 'Error', type: ErrorResponseDto })
@Controller('verses')
export class VersesController {
    constructor(private readonly versesService: VersesService) {}

    @Get('index')
    @ApiEndpoint({ response: VerseIndexEntryDto, isArray: true, description: 'Every book and chapter your sermons reference, in Bible order' })
    index(@CurrentUser() user: AuthUser): Promise<VerseIndexEntryDto[]> {
        return this.versesService.index(user.id);
    }

    @Get(':ref/occurrences')
    @ApiParam({ name: 'ref', example: 'JHN.15.5' })
    @ApiEndpoint({ response: VerseOccurrenceDto, isArray: true, description: 'Your sermons that cite this reference or an overlapping one, newest first' })
    occurrences(@CurrentUser() user: AuthUser, @Param('ref') ref: string): Promise<VerseOccurrenceDto[]> {
        return this.versesService.occurrences(user.id, ref);
    }
}
