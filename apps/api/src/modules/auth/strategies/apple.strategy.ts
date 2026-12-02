import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import type { Request } from 'express';
import { Strategy } from 'passport-custom';
import { ValidationUtils } from '@app/core';
import { AppleSignInDto, type SessionDto } from '../dto/index.js';
import { AuthService } from '../services/auth.service.js';
import { AuthUtils } from '../utils/auth.util.js';
import { AppleIdTokenVerifier } from '../verifiers/apple-id-token.verifier.js';

@Injectable()
export class AppleStrategy extends PassportStrategy(Strategy, 'apple') {
    constructor(
        private readonly verifier: AppleIdTokenVerifier,
        private readonly authService: AuthService,
    ) {
        super();
    }

    async validate(req: Request): Promise<SessionDto> {
        const body = ValidationUtils.validateOrThrow(AppleSignInDto, req.body);
        const identity = await this.verifier.verify(body);
        return this.authService.signInWithIdentity(identity, AuthUtils.clientContext(req));
    }
}
