import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AppConfigService, AppException } from '@app/core';
import { UserStatusCache } from '../../users/services/user-status.cache.js';
import type { AccessTokenClaims } from '../types/access-token-claims.type.js';
import type { AuthUser } from '../types/auth-user.type.js';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
    constructor(
        config: AppConfigService,
        private readonly userStatus: UserStatusCache,
    ) {
        const auth = config.get('authConfig');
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
        if (payload.typ !== 'access' || typeof payload.sub !== 'string') throw AppException.unauthorized('Invalid access token');
        if (!(await this.userStatus.isActive(payload.sub))) throw AppException.unauthorized('Account not found');
        return { id: payload.sub };
    }
}
