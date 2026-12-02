import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import type { Request } from 'express';
import { Strategy } from 'passport-custom';
import { ValidationUtils } from '@app/core';
import { GoogleSignInDto, type SessionDto } from '../dto/index.js';
import { AuthService } from '../services/auth.service.js';
import { AuthUtils } from '../utils/auth.util.js';
import { GoogleIdTokenVerifier } from '../verifiers/google-id-token.verifier.js';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
    constructor(
        private readonly verifier: GoogleIdTokenVerifier,
        private readonly authService: AuthService,
    ) {
        super();
    }

    async validate(req: Request): Promise<SessionDto> {
        const body = ValidationUtils.validateOrThrow(GoogleSignInDto, req.body);
        const identity = await this.verifier.verify(body);
        return this.authService.signInWithIdentity(identity, AuthUtils.clientContext(req));
    }
}
