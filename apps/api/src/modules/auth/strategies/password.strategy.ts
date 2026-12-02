import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import type { Request } from 'express';
import { Strategy } from 'passport-custom';
import { ValidationUtils } from '@app/core';
import { PasswordSignInDto, type SessionDto } from '../dto/index.js';
import { PasswordAuthService } from '../services/password-auth.service.js';
import { AuthUtils } from '../utils/auth.util.js';

@Injectable()
export class PasswordStrategy extends PassportStrategy(Strategy, 'password') {
    constructor(private readonly passwordAuthService: PasswordAuthService) {
        super();
    }

    validate(req: Request): Promise<SessionDto> {
        const { email, password } = ValidationUtils.validateOrThrow(PasswordSignInDto, req.body);
        return this.passwordAuthService.signIn(email, password, AuthUtils.clientContext(req));
    }
}
