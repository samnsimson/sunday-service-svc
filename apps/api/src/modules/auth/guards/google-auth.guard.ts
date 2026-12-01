import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { rethrow } from '../utils/rethrow.util.js';

@Injectable()
export class GoogleAuthGuard extends AuthGuard('google') {
    override handleRequest<TUser>(err: unknown, user: TUser | false): TUser {
        return rethrow(err, user);
    }
}
