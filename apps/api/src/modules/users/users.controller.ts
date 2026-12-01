import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiDefaultResponse, ApiNoContentResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ErrorResponseDto } from '@app/core';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { AuthUser } from '../auth/types/auth.types.js';
import { UpdateMeDto, UserDto } from './dto/index.js';
import { UsersService } from './users.service.js';

@ApiTags('me')
@ApiBearerAuth()
@ApiDefaultResponse({ description: 'Error', type: ErrorResponseDto })
@Controller('me')
export class UsersController {
    constructor(private readonly usersService: UsersService) {}

    @Get()
    @ApiOkResponse({ type: UserDto })
    getMe(@CurrentUser() user: AuthUser): Promise<UserDto> {
        return this.usersService.getMe(user.id);
    }

    @Patch()
    @ApiOkResponse({ type: UserDto })
    updateMe(@CurrentUser() user: AuthUser, @Body() body: UpdateMeDto): Promise<UserDto> {
        return this.usersService.updateMe(user.id, body);
    }

    @Delete()
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiNoContentResponse({ description: 'Account deleted; every session is signed out' })
    deleteMe(@CurrentUser() user: AuthUser): Promise<void> {
        return this.usersService.deleteMe(user.id);
    }
}
