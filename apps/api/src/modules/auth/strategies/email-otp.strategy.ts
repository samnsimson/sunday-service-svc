import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import type { Request } from 'express';
import { Strategy } from 'passport-custom';
import { validateOrThrow } from '@app/core';
import { AuthProvider, OtpPurpose } from '@app/contracts';
import { EmailVerifyDto, type SessionDto } from '../dto/index.js';
import { AuthService } from '../services/auth.service.js';
import { OtpService } from '../services/otp.service.js';
import { clientContext } from '../utils/client-context.util.js';

@Injectable()
export class EmailOtpStrategy extends PassportStrategy(Strategy, 'email-otp') {
    constructor(
        private readonly otpService: OtpService,
        private readonly authService: AuthService,
    ) {
        super();
    }

    async validate(req: Request): Promise<SessionDto> {
        const { email, code } = validateOrThrow(EmailVerifyDto, req.body);
        await this.otpService.verify(OtpPurpose.SIGN_IN, email, code);
        const identity = { provider: AuthProvider.EMAIL, subject: email, email, emailVerified: true, displayName: null };
        return this.authService.signInWithIdentity(identity, clientContext(req));
    }
}
