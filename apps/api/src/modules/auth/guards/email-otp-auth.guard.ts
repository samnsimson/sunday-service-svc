import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { resolveUser } from '../utils/resolve-user.util.js';

@Injectable()
export class EmailOtpAuthGuard extends AuthGuard('email-otp') {
    override handleRequest<TUser>(err: unknown, user: TUser | false): TUser {
        return resolveUser(err, user);
    }
}
