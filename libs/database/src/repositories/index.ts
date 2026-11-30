import { AuthIdentitiesRepository } from './auth-identities.repository.js';
import { EmailOtpsRepository } from './email-otps.repository.js';
import { RefreshTokensRepository } from './refresh-tokens.repository.js';
import { UsersRepository } from './users.repository.js';

export * from './auth-identities.repository.js';
export * from './base.repository.js';
export * from './email-otps.repository.js';
export * from './refresh-tokens.repository.js';
export * from './users.repository.js';

export const REPOSITORIES = [UsersRepository, AuthIdentitiesRepository, EmailOtpsRepository, RefreshTokensRepository];
