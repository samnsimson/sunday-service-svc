import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { type AppConfig, AppException } from '@app/core';
import { UserStatusCache } from '../../users/user-status.cache.js';
import type { AccessTokenClaims, AuthUser } from '../types/auth.types.js';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
    constructor(
        config: ConfigService<AppConfig, true>,
        private readonly userStatus: UserStatusCache,
    ) {
        const auth = config.get('authConfig', { infer: true });
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            secretOrKey: auth.accessSecret,
            issuer: auth.issuer,
            audience: auth.audience,
            algorithms: ['HS256'],
            ignoreExpiration: false,
        });
    }

    async validate(payload: AccessTokenClaims): Promise<AuthUser> {
        if (payload.typ !== 'access' || typeof payload.sub !== 'string') {
            throw AppException.unauthorized('Invalid access token');
        }
        if (!(await this.userStatus.isActive(payload.sub))) {
            throw AppException.unauthorized('Account not found');
        }
        return { id: payload.sub };
    }
}
