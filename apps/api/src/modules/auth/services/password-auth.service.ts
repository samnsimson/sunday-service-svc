import { HttpStatus, Injectable } from '@nestjs/common';
import { ErrorCode, OtpPurpose } from '@app/contracts';
import { AppException } from '@app/core';
import { type TransactionalAdapterTypeOrm, TransactionHost, UsersRepository } from '@app/database';
import type { SessionDto } from '../dto/session.dto.js';
import type { ClientContext } from '../types/auth.types.js';
import { AuthService } from './auth.service.js';
import { OtpService } from './otp.service.js';
import { PasswordHasher } from './password-hasher.service.js';
import { TokenService } from './token.service.js';

// SPEC-GAP: password auth isn't in the spec. Unverified accounts get no session; code-sending
// endpoints always return 202 so they don't reveal which emails have accounts.
@Injectable()
export class PasswordAuthService {
    constructor(
        private readonly users: UsersRepository,
        private readonly hasher: PasswordHasher,
        private readonly otp: OtpService,
        private readonly auth: AuthService,
        private readonly tokens: TokenService,
        private readonly txHost: TransactionHost<TransactionalAdapterTypeOrm>,
    ) {}

    async signUp(email: string, password: string, displayName: string | null, ip: string | null): Promise<void> {
        const passwordHash = await this.hasher.hash(password);
        const existing = await this.users.findWithPasswordHashByEmail(email);
        if (existing?.emailVerifiedAt) return;

        if (existing) {
            await this.users.setPasswordHash(existing.id, passwordHash);
        } else {
            await this.users.create({ email, emailVerifiedAt: null, displayName, passwordHash });
        }
        await this.otp.send(OtpPurpose.VERIFY_EMAIL, email, ip);
    }

    async resendVerification(email: string, ip: string | null): Promise<void> {
        const user = await this.users.findWithPasswordHashByEmail(email);
        if (!user || user.emailVerifiedAt || !user.passwordHash) return;
        await this.otp.send(OtpPurpose.VERIFY_EMAIL, email, ip);
    }

    async verifyEmail(email: string, code: string, client: ClientContext): Promise<SessionDto> {
        await this.otp.verify(OtpPurpose.VERIFY_EMAIL, email, code);
        const user = await this.users.findActiveByEmail(email);
        if (!user) throw AppException.unauthorized('That code is not right. Check it and try again.', ErrorCode.OTP_INVALID);

        const wasVerified = user.emailVerifiedAt !== null;
        await this.users.markEmailVerified(user.id);
        const verified = (await this.users.findActiveById(user.id)) ?? user;
        const session = await this.auth.startSession(verified, client, !wasVerified);
        if (!wasVerified) await this.auth.sendWelcome(verified);
        return session;
    }

    async signIn(email: string, password: string, client: ClientContext): Promise<SessionDto> {
        const user = await this.users.findWithPasswordHashByEmail(email);
        const valid = await this.hasher.verify(password, user?.passwordHash ?? null);
        if (!user || !valid) {
            throw AppException.unauthorized('That email and password don’t match.', ErrorCode.INVALID_CREDENTIALS);
        }
        if (!user.emailVerifiedAt) {
            throw new AppException(ErrorCode.EMAIL_NOT_VERIFIED, 'Confirm your email before signing in.', HttpStatus.FORBIDDEN);
        }
        return this.auth.startSession(user, client, false);
    }

    async forgotPassword(email: string, ip: string | null): Promise<void> {
        const user = await this.users.findActiveByEmail(email);
        if (!user) return;
        await this.otp.send(OtpPurpose.RESET_PASSWORD, email, ip);
    }

    async resetPassword(email: string, code: string, password: string): Promise<void> {
        await this.otp.verify(OtpPurpose.RESET_PASSWORD, email, code);
        const user = await this.users.findActiveByEmail(email);
        if (!user) throw AppException.unauthorized('That code is not right. Check it and try again.', ErrorCode.OTP_INVALID);

        const passwordHash = await this.hasher.hash(password);
        await this.txHost.withTransaction(async () => {
            await this.users.setPasswordHash(user.id, passwordHash);
            await this.users.markEmailVerified(user.id);
            await this.tokens.revokeAll(user.id, 'password_reset');
        });
    }
}
