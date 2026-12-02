import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { resolveUser } from '../utils/resolve-user.util.js';

@Injectable()
export class PasswordAuthGuard extends AuthGuard('password') {
    override handleRequest<TUser>(err: unknown, user: TUser | false): TUser {
        return resolveUser(err, user);
    }
}
