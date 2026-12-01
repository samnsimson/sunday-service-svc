import { AudioChunksRepository } from '../repositories/audio-chunks.repository.js';
import { AuthIdentitiesRepository } from '../repositories/auth-identities.repository.js';
import { EmailOtpsRepository } from '../repositories/email-otps.repository.js';
import { RefreshTokensRepository } from '../repositories/refresh-tokens.repository.js';
import { SermonsRepository } from '../repositories/sermons.repository.js';
import { UsersRepository } from '../repositories/users.repository.js';

export const REPOSITORIES = [UsersRepository, AuthIdentitiesRepository, EmailOtpsRepository, RefreshTokensRepository, SermonsRepository, AudioChunksRepository];
