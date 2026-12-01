import { Module } from '@nestjs/common';
import { UsersController } from './controllers/users.controller.js';
import { UserStatusCache } from './services/user-status.cache.js';
import { UsersService } from './services/users.service.js';

@Module({
    controllers: [UsersController],
    providers: [UsersService, UserStatusCache],
    exports: [UserStatusCache],
})
export class UsersModule {}
