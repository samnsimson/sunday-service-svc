import { Body, Controller, HttpStatus, Param, ParseIntPipe, ParseUUIDPipe, Post } from '@nestjs/common';
import { ApiDefaultResponse, ApiTags } from '@nestjs/swagger';
import { ErrorResponseDto } from '@app/core';
import { ApiEndpoint } from '../../../common/decorators/api-endpoint.decorator.js';
import { CurrentUser } from '../../auth/decorators/current-user.decorator.js';
import type { AuthUser } from '../../auth/types/auth-user.type.js';
import { SermonRefDto } from '../../sermons/dto/sermon/sermon-ref.dto.js';
import { ChunkPresignThrottle } from '../decorators/chunk-presign-throttle.decorator.js';
import { ChunkDto } from '../dto/chunk.dto.js';
import { FinishRecordingDto } from '../dto/finish-recording.dto.js';
import { PresignChunkDto } from '../dto/presign-chunk.dto.js';
import { PresignedChunkDto } from '../dto/presigned-chunk.dto.js';
import { UploadsService } from '../services/uploads.service.js';

@ApiTags('uploads')
@ApiDefaultResponse({ description: 'Error', type: ErrorResponseDto })
@Controller('sermons/:id')
export class UploadsController {
    constructor(private readonly uploadsService: UploadsService) {}

    @Post('chunks')
    @ChunkPresignThrottle()
    @ApiEndpoint({ status: HttpStatus.CREATED, response: PresignedChunkDto, description: 'Presigned PUT for one audio chunk (15 minutes)' })
    presign(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string, @Body() body: PresignChunkDto): Promise<PresignedChunkDto> {
        return this.uploadsService.presign(user.id, id, body);
    }

    @Post('chunks/:index/complete')
    @ApiEndpoint({ response: ChunkDto, description: 'Confirm a chunk after its PUT succeeded' })
    complete(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string, @Param('index', ParseIntPipe) index: number): Promise<ChunkDto> {
        return this.uploadsService.complete(user.id, id, index);
    }

    @Post('finish')
    @ApiEndpoint({ response: SermonRefDto, description: 'Start processing once every chunk is confirmed. Idempotent' })
    finish(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string, @Body() body: FinishRecordingDto): Promise<SermonRefDto> {
        return this.uploadsService.finish(user.id, id, body);
    }
}
