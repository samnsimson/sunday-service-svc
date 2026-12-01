import { Body, Controller, Delete, HttpStatus, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { ApiDefaultResponse, ApiTags } from '@nestjs/swagger';
import { ErrorResponseDto } from '@app/core';
import { ApiEndpoint } from '../../../common/decorators/api-endpoint.decorator.js';
import { CurrentUser } from '../../auth/decorators/current-user.decorator.js';
import type { AuthUser } from '../../auth/types/auth-user.type.js';
import { PointDto } from '../dto/notes/point.dto.js';
import { CreatePointDto } from '../dto/points/create-point.dto.js';
import { ReorderPointsDto } from '../dto/points/reorder-points.dto.js';
import { UpdatePointDto } from '../dto/points/update-point.dto.js';
import { PointsService } from '../services/points.service.js';

@ApiTags('sermon points')
@ApiDefaultResponse({ description: 'Error', type: ErrorResponseDto })
@Controller('sermons/:id/points')
export class PointsController {
    constructor(private readonly pointsService: PointsService) {}

    @Post()
    @ApiEndpoint({ status: HttpStatus.CREATED, response: PointDto, description: "Add the user's own point at the end" })
    create(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string, @Body() body: CreatePointDto): Promise<PointDto> {
        return this.pointsService.create(user.id, id, body);
    }

    @Patch('order')
    @ApiEndpoint({ response: PointDto, isArray: true })
    reorder(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string, @Body() body: ReorderPointsDto): Promise<PointDto[]> {
        return this.pointsService.reorder(user.id, id, body.ids);
    }

    @Patch(':pointId')
    @ApiEndpoint({ response: PointDto })
    update(
        @CurrentUser() user: AuthUser,
        @Param('id', ParseUUIDPipe) id: string,
        @Param('pointId', ParseUUIDPipe) pointId: string,
        @Body() body: UpdatePointDto,
    ): Promise<PointDto> {
        return this.pointsService.update(user.id, id, pointId, body);
    }

    @Post(':pointId/restore')
    @ApiEndpoint({ response: PointDto, description: "Put the AI's original wording back" })
    restore(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string, @Param('pointId', ParseUUIDPipe) pointId: string): Promise<PointDto> {
        return this.pointsService.restore(user.id, id, pointId);
    }

    @Delete(':pointId')
    @ApiEndpoint({ status: HttpStatus.NO_CONTENT })
    remove(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string, @Param('pointId', ParseUUIDPipe) pointId: string): Promise<void> {
        return this.pointsService.remove(user.id, id, pointId);
    }

    @Post(':pointId/undo-delete')
    @ApiEndpoint({ response: PointDto, description: 'Bring back a point deleted in the last 10 seconds' })
    undoDelete(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string, @Param('pointId', ParseUUIDPipe) pointId: string): Promise<PointDto> {
        return this.pointsService.undoDelete(user.id, id, pointId);
    }
}
