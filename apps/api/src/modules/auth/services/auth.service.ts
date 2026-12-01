import { Injectable, Logger } from '@nestjs/common';
import { maskEmail } from '@app/core';
import { AuthIdentitiesRepository, type TransactionalAdapterTypeOrm, TransactionHost, type UserEntity, UsersRepository } from '@app/database';
import { MailQueue } from '@app/queue';
import { toUser } from '../../users/user.mapper.js';
import type { SessionDto } from '../dto/session.dto.js';
import type { ClientContext, VerifiedIdentity } from '../types/auth.types.js';
import { type IssuedTokens, TokenService } from './token.service.js';

@Injectable()
export class AuthService {
    private readonly logger = new Logger(AuthService.name);

    constructor(
        private readonly users: UsersRepository,
        private readonly identities: AuthIdentitiesRepository,
        private readonly tokens: TokenService,
        private readonly txHost: TransactionHost<TransactionalAdapterTypeOrm>,
        private readonly mailQueue: MailQueue,
    ) {}

    async signInWithIdentity(identity: VerifiedIdentity, client: ClientContext): Promise<SessionDto> {
        const { user, session } = await this.txHost.withTransaction(async () => {
            const { user, isNewUser } = await this.resolveUser(identity);
            return { user, session: await this.startSession(user, client, isNewUser) };
        });
        if (session.isNewUser) await this.sendWelcome(user);
        return session;
    }

    async startSession(user: UserEntity, client: ClientContext, isNewUser: boolean): Promise<SessionDto> {
        const tokens = await this.tokens.issueForNewSession(user.id, client);
        return this.toSession(user, tokens, isNewUser);
    }

    async sendWelcome({ id, email, displayName }: UserEntity): Promise<void> {
        if (!email) return;
        try {
            await this.mailQueue.sendWelcome({ userId: id, email, displayName });
        } catch (err) {
            this.logger.error(`Queueing welcome email to ${maskEmail(email)} failed: ${err instanceof Error ? err.message : 'unknown error'}`);
        }
    }

    async refresh(refreshToken: string, client: ClientContext): Promise<SessionDto> {
        const { user, tokens } = await this.tokens.rotate(refreshToken, client);
        return this.toSession(user, tokens, false);
    }

    logout(userId: string, refreshToken: string): Promise<void> {
        return this.tokens.revokePresented(userId, refreshToken);
    }

    async logoutAll(userId: string): Promise<void> {
        await this.tokens.revokeAll(userId, 'logout_all');
    }

    private async resolveUser(identity: VerifiedIdentity): Promise<{ user: UserEntity; isNewUser: boolean }> {
        const known = await this.findUserByIdentity(identity);
        if (known) return { user: await this.refreshProfileFromIdentity(known, identity), isNewUser: false };
        const linked = await this.findUserByVerifiedEmail(identity);
        const user = linked ? await this.refreshProfileFromIdentity(linked, identity) : await this.createUser(identity);
        await this.linkIdentity(user.id, identity);
        return { user, isNewUser: !linked };
    }

    private async findUserByIdentity(identity: VerifiedIdentity): Promise<UserEntity | null> {
        const existing = await this.identities.findActive(identity.provider, identity.subject);
        if (!existing) return null;

        const user = await this.users.findActiveById(existing.userId);
        if (!user) {
            await this.identities.softDeleteAllForUser(existing.userId);
            return null;
        }
        await this.identities.touch(existing.userId, existing.id);
        return user;
    }

    private findUserByVerifiedEmail(identity: VerifiedIdentity): Promise<UserEntity | null> {
        if (!identity.email || !identity.emailVerified) return Promise.resolve(null);
        return this.users.findActiveByEmail(identity.email);
    }

    private createUser(identity: VerifiedIdentity): Promise<UserEntity> {
        return this.users.create({
            email: identity.email,
            emailVerifiedAt: identity.email && identity.emailVerified ? new Date() : null,
            displayName: identity.displayName,
        });
    }

    private async linkIdentity(userId: string, identity: VerifiedIdentity): Promise<void> {
        await this.identities.create(userId, { provider: identity.provider, providerSubject: identity.subject, email: identity.email });
    }

    private async refreshProfileFromIdentity(user: UserEntity, identity: VerifiedIdentity): Promise<UserEntity> {
        const verified = await this.verifyEmailFromIdentity(user, identity);
        const named = await this.fillDisplayName(user, identity);
        return verified || named ? ((await this.users.findActiveById(user.id)) ?? user) : user;
    }

    private async verifyEmailFromIdentity(user: UserEntity, identity: VerifiedIdentity): Promise<boolean> {
        const sameEmail = !!identity.email && user.email?.toLowerCase() === identity.email.toLowerCase();
        if (!identity.emailVerified || user.emailVerifiedAt || !sameEmail) return false;
        await this.users.markEmailVerified(user.id);
        await this.users.setPasswordHash(user.id, null);
        return true;
    }

    private async fillDisplayName(user: UserEntity, identity: VerifiedIdentity): Promise<boolean> {
        if (!identity.displayName || user.displayName) return false;
        await this.users.setDisplayNameIfEmpty(user.id, identity.displayName);
        return true;
    }

    private toSession(user: UserEntity, tokens: IssuedTokens, isNewUser: boolean): SessionDto {
        return {
            accessToken: tokens.accessToken,
            accessTokenExpiresAt: tokens.accessTokenExpiresAt.toISOString(),
            refreshToken: tokens.refreshToken,
            user: toUser(user),
            isNewUser,
        };
    }
}
