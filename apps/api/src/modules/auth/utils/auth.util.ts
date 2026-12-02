import { createHash, randomInt } from 'node:crypto';
import type { Request } from 'express';
import { AppException } from '@app/core';
import type { ClientContext } from '../types/client-context.type.js';

export class AuthUtils {
    static clientContext(req: Request): ClientContext {
        const userAgent = req.headers['user-agent'];
        return {
            userAgent: typeof userAgent === 'string' ? userAgent.slice(0, 512) : null,
            ip: req.ip ?? null,
        };
    }

    static generateOtpCode(): string {
        return randomInt(0, 1_000_000).toString().padStart(6, '0');
    }

    static hashRefreshToken(token: string): string {
        return createHash('sha256').update(token).digest('hex');
    }

    static resolveUser<TUser>(err: unknown, user: TUser | false): TUser {
        if (err) throw err;
        if (!user) throw AppException.unauthorized();
        return user;
    }
}
