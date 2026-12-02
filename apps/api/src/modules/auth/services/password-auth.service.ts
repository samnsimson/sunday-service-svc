import { HttpStatus, Injectable } from '@nestjs/common';
import { ErrorCode, OtpPurpose } from '@app/contracts';
import { AppException } from '@app/core';
import { DatabaseUtils, type TransactionalAdapterTypeOrm, TransactionHost, type UserEntity, UsersRepository } from '@app/database';
import { SessionDto } from '../dto/session.dto.js';
import type { ClientContext } from '../types/client-context.type.js';
import { AuthService } from './auth.service.js';
import { OtpService } from './otp.service.js';
import { PasswordHasher } from './password-hasher.service.js';
import { TokenService } from './token.service.js';

type UserWithPassword = UserEntity & { passwordHash: string | null };

const invalidCredentials = () => AppException.unauthorized('That email and password don’t match.', ErrorCode.INVALID_CREDENTIALS);
const invalidCode = () => AppException.unauthorized('That code is not right. Check it and try again.', ErrorCode.OTP_INVALID);
const emailNotVerified = () => new AppException(ErrorCode.EMAIL_NOT_VERIFIED, 'Confirm your email before signing in.', HttpStatus.FORBIDDEN);

// SPEC-GAP: password auth isn't in the spec. Unverified accounts get no session; code-sending
// endpoints always return 202 so they don't reveal which emails have accounts.
@Injectable()
export class PasswordAuthService {
    constructor(
        private readonly userRepo: UsersRepository,
        private readonly hasher: PasswordHasher,
        private readonly otpService: OtpService,
        private readonly authService: AuthService,
        private readonly tokenService: TokenService,
        private readonly txHost: TransactionHost<TransactionalAdapterTypeOrm>,
    ) {}

    async signUp(email: string, password: string, displayName: string | null, ip: string | null): Promise<void> {
        const passwordHash = await this.hasher.hash(password);
        const saved = await this.savePendingPassword(email, passwordHash, displayName);
        if (saved) await this.otpService.send(OtpPurpose.VERIFY_EMAIL, email, ip);
    }

    async resendVerification(email: string, ip: string | null): Promise<void> {
        const user = await this.userRepo.findWithPasswordHashByEmail(email);
        if (user && !user.emailVerifiedAt && user.passwordHash) {
            await this.otpService.send(OtpPurpose.VERIFY_EMAIL, email, ip);
        }
    }

    async verifyEmail(email: string, code: string, password: string, client: ClientContext): Promise<SessionDto> {
        await this.otpService.verify(OtpPurpose.VERIFY_EMAIL, email, code);
        const user = await this.findByCredentials(email, password);
        const isNewUser = user.emailVerifiedAt === null;
        const verified = await this.markVerified(user);
        const session = await this.authService.startSession(verified, client, isNewUser);
        if (isNewUser) await this.authService.sendWelcome(verified);
        return session;
    }

    async signIn(email: string, password: string, client: ClientContext): Promise<SessionDto> {
        const user = await this.findByCredentials(email, password);
        if (!user.emailVerifiedAt) throw emailNotVerified();
        return this.authService.startSession(user, client, false);
    }

    async forgotPassword(email: string, ip: string | null): Promise<void> {
        const user = await this.userRepo.findActiveByEmail(email);
        if (user) await this.otpService.send(OtpPurpose.RESET_PASSWORD, email, ip);
    }

    async resetPassword(email: string, code: string, password: string): Promise<void> {
        await this.otpService.verify(OtpPurpose.RESET_PASSWORD, email, code);
        const user = await this.userRepo.findActiveByEmail(email);
        if (!user) throw invalidCode();
        await this.replacePassword(user.id, await this.hasher.hash(password));
    }

    private async savePendingPassword(email: string, passwordHash: string, displayName: string | null): Promise<boolean> {
        const existing = await this.userRepo.findWithPasswordHashByEmail(email);
        if (existing?.emailVerifiedAt) return false;
        if (existing) {
            await this.userRepo.setPasswordHash(existing.id, passwordHash);
            return true;
        }
        return this.createUnverifiedUser(email, passwordHash, displayName);
    }

    private async createUnverifiedUser(email: string, passwordHash: string, displayName: string | null): Promise<boolean> {
        try {
            await this.userRepo.create({ email, emailVerifiedAt: null, displayName, passwordHash });
            return true;
        } catch (err) {
            if (DatabaseUtils.isUniqueViolation(err)) return false;
            throw err;
        }
    }

    private async findByCredentials(email: string, password: string): Promise<UserWithPassword> {
        const user = await this.userRepo.findWithPasswordHashByEmail(email);
        const valid = await this.hasher.verify(password, user?.passwordHash ?? null);
        if (!user || !valid) throw invalidCredentials();
        return user;
    }

    private async markVerified(user: UserEntity): Promise<UserEntity> {
        await this.userRepo.markEmailVerified(user.id);
        return (await this.userRepo.findActiveById(user.id)) ?? user;
    }

    private replacePassword(userId: string, passwordHash: string): Promise<void> {
        return this.txHost.withTransaction(async () => {
            await this.userRepo.setPasswordHash(userId, passwordHash);
            await this.userRepo.markEmailVerified(userId);
            await this.tokenService.revokeAll(userId, 'password_reset');
        });
    }
}
