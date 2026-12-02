import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthUtils } from '../utils/auth.util.js';

@Injectable()
export class AppleAuthGuard extends AuthGuard('apple') {
    override handleRequest<TUser>(err: unknown, user: TUser | false): TUser {
        return AuthUtils.resolveUser(err, user);
    }
}
