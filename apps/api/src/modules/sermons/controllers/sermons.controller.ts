import { Body, Controller, Delete, Get, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiDefaultResponse, ApiTags } from '@nestjs/swagger';
import { ErrorResponseDto } from '@app/core';
import { ApiEndpoint } from '../../../common/decorators/api-endpoint.decorator.js';
import { CurrentUser } from '../../auth/decorators/current-user.decorator.js';
import type { AuthUser } from '../../auth/types/auth-user.type.js';
import { LibraryPageDto } from '../dto/library/library-page.dto.js';
import { LibraryQueryDto } from '../dto/library/library-query.dto.js';
import { AudioUrlQueryDto } from '../dto/sermon/audio-url-query.dto.js';
import { AudioUrlDto } from '../dto/sermon/audio-url.dto.js';
import { CreateSermonDto } from '../dto/sermon/create-sermon.dto.js';
import { SermonRefDto } from '../dto/sermon/sermon-ref.dto.js';
import { SermonStatusDto } from '../dto/sermon/sermon-status.dto.js';
import { SermonDto } from '../dto/sermon/sermon.dto.js';
import { SummaryDto } from '../dto/sermon/summary.dto.js';
import { TranscriptDto } from '../dto/sermon/transcript.dto.js';
import { UpdateSermonDto } from '../dto/sermon/update-sermon.dto.js';
import { UpdateSummaryDto } from '../dto/sermon/update-summary.dto.js';
import { SermonsService } from '../services/sermons.service.js';

@ApiTags('sermons')
@ApiDefaultResponse({ description: 'Error', type: ErrorResponseDto })
@Controller('sermons')
export class SermonsController {
    constructor(private readonly sermonsService: SermonsService) {}

    @Post()
    @ApiEndpoint({ status: HttpStatus.CREATED, response: SermonRefDto, description: 'Create the sermon when recording starts. Idempotent per clientId' })
    create(@CurrentUser() user: AuthUser, @Body() body: CreateSermonDto): Promise<SermonRefDto> {
        return this.sermonsService.create(user.id, body);
    }

    @Get()
    @ApiEndpoint({ response: LibraryPageDto, description: 'Library, newest first' })
    list(@CurrentUser() user: AuthUser, @Query() query: LibraryQueryDto): Promise<LibraryPageDto> {
        return this.sermonsService.list(user.id, query);
    }

    @Get(':id')
    @ApiEndpoint({ response: SermonDto })
    get(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string): Promise<SermonDto> {
        return this.sermonsService.get(user.id, id);
    }

    @Get(':id/status')
    @ApiEndpoint({ response: SermonStatusDto, description: 'Polling fallback for the processing screen' })
    status(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string): Promise<SermonStatusDto> {
        return this.sermonsService.status(user.id, id);
    }

    @Get(':id/audio-url')
    @ApiEndpoint({ response: AudioUrlDto, description: 'Short-lived presigned URL for playback' })
    audioUrl(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string, @Query() query: AudioUrlQueryDto): Promise<AudioUrlDto> {
        return this.sermonsService.audioUrl(user.id, id, query.startMs);
    }

    @Get(':id/transcript')
    @ApiEndpoint({ response: TranscriptDto })
    transcript(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string): Promise<TranscriptDto> {
        return this.sermonsService.transcript(user.id, id);
    }

    @Patch(':id')
    @ApiEndpoint({ response: SermonDto })
    update(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string, @Body() body: UpdateSermonDto): Promise<SermonDto> {
        return this.sermonsService.update(user.id, id, body);
    }

    @Delete(':id')
    @ApiEndpoint({ status: HttpStatus.NO_CONTENT })
    remove(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string): Promise<void> {
        return this.sermonsService.remove(user.id, id);
    }

    @Patch(':id/summary')
    @ApiEndpoint({ response: SummaryDto })
    updateSummary(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string, @Body() body: UpdateSummaryDto): Promise<SummaryDto> {
        return this.sermonsService.updateSummary(user.id, id, body.summary);
    }

    @Post(':id/summary/restore')
    @ApiEndpoint({ response: SummaryDto, description: "Put the AI's original summary back" })
    restoreSummary(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string): Promise<SummaryDto> {
        return this.sermonsService.restoreSummary(user.id, id);
    }
}
