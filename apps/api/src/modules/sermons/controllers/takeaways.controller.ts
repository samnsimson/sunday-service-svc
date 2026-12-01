import { Body, Controller, Param, ParseUUIDPipe, Patch } from '@nestjs/common';
import { ApiDefaultResponse, ApiTags } from '@nestjs/swagger';
import { ErrorResponseDto } from '@app/core';
import { ApiEndpoint } from '../../../common/decorators/api-endpoint.decorator.js';
import { CurrentUser } from '../../auth/decorators/current-user.decorator.js';
import type { AuthUser } from '../../auth/types/auth-user.type.js';
import { TakeawayDto } from '../dto/notes/takeaway.dto.js';
import { UpdateTakeawayDto } from '../dto/notes/update-takeaway.dto.js';
import { TakeawaysService } from '../services/takeaways.service.js';

@ApiTags('sermon takeaways')
@ApiDefaultResponse({ description: 'Error', type: ErrorResponseDto })
@Controller('sermons/:id/takeaways')
export class TakeawaysController {
    constructor(private readonly takeawaysService: TakeawaysService) {}

    @Patch(':takeawayId')
    @ApiEndpoint({ response: TakeawayDto })
    update(
        @CurrentUser() user: AuthUser,
        @Param('id', ParseUUIDPipe) id: string,
        @Param('takeawayId', ParseUUIDPipe) takeawayId: string,
        @Body() body: UpdateTakeawayDto,
    ): Promise<TakeawayDto> {
        return this.takeawaysService.update(user.id, id, takeawayId, body);
    }
}
