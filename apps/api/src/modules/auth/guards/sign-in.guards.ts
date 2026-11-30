import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AppException } from '@app/core';

function rethrow<TUser>(err: unknown, user: TUser | false): TUser {
    if (err) throw err;
    if (!user) throw AppException.unauthorized();
    return user;
}

@Injectable()
export class AppleAuthGuard extends AuthGuard('apple') {
    override handleRequest<TUser>(err: unknown, user: TUser | false): TUser {
        return rethrow(err, user);
    }
}

@Injectable()
export class GoogleAuthGuard extends AuthGuard('google') {
    override handleRequest<TUser>(err: unknown, user: TUser | false): TUser {
        return rethrow(err, user);
    }
}

@Injectable()
export class EmailOtpAuthGuard extends AuthGuard('email-otp') {
    override handleRequest<TUser>(err: unknown, user: TUser | false): TUser {
        return rethrow(err, user);
    }
}

@Injectable()
export class PasswordAuthGuard extends AuthGuard('password') {
    override handleRequest<TUser>(err: unknown, user: TUser | false): TUser {
        return rethrow(err, user);
    }
}
