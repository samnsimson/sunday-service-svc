import { Module } from '@nestjs/common';
import { UserStatusCache } from './user-status.cache.js';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

@Module({
    controllers: [UsersController],
    providers: [UsersService, UserStatusCache],
    exports: [UserStatusCache],
})
export class UsersModule {}
