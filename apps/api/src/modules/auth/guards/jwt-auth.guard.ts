import { type ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { AppException } from '@app/core';
import { IS_PUBLIC_KEY } from '../constants/is-public-key.constant.js';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
    constructor(private readonly reflector: Reflector) {
        super();
    }

    override canActivate(context: ExecutionContext) {
        const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [context.getHandler(), context.getClass()]);
        return isPublic ? true : super.canActivate(context);
    }

    override handleRequest<TUser>(err: unknown, user: TUser | false): TUser {
        if (err instanceof AppException) throw err;
        if (err || !user) throw AppException.unauthorized('Missing, invalid or expired access token');
        return user;
    }
}
