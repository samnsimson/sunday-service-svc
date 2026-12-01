import { Body, Controller, Delete, Get, HttpStatus, Patch } from '@nestjs/common';
import { ApiDefaultResponse, ApiTags } from '@nestjs/swagger';
import { ErrorResponseDto } from '@app/core';
import { ApiEndpoint } from '../../../common/decorators/api-endpoint.decorator.js';
import { CurrentUser } from '../../auth/decorators/current-user.decorator.js';
import type { AuthUser } from '../../auth/types/auth-user.type.js';
import { UpdateMeDto } from '../dto/update-me.dto.js';
import { UserDto } from '../dto/user.dto.js';
import { UsersService } from '../services/users.service.js';

@ApiTags('me')
@ApiDefaultResponse({ description: 'Error', type: ErrorResponseDto })
@Controller('me')
export class UsersController {
    constructor(private readonly usersService: UsersService) {}

    @Get()
    @ApiEndpoint({ response: UserDto })
    getMe(@CurrentUser() user: AuthUser): Promise<UserDto> {
        return this.usersService.getMe(user.id);
    }

    @Patch()
    @ApiEndpoint({ response: UserDto })
    updateMe(@CurrentUser() user: AuthUser, @Body() body: UpdateMeDto): Promise<UserDto> {
        return this.usersService.updateMe(user.id, body);
    }

    @Delete()
    @ApiEndpoint({ status: HttpStatus.NO_CONTENT })
    deleteMe(@CurrentUser() user: AuthUser): Promise<void> {
        return this.usersService.deleteMe(user.id);
    }
}
