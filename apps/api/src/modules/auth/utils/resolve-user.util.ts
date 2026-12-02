import { AppException } from '@app/core';

export function resolveUser<TUser>(err: unknown, user: TUser | false): TUser {
    if (err) throw err;
    if (!user) throw AppException.unauthorized();
    return user;
}
