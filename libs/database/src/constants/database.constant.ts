import { AudioChunkEntity } from '../entities/audio-chunk.entity.js';
import { AuthIdentityEntity } from '../entities/auth-identity.entity.js';
import { EmailOtpEntity } from '../entities/email-otp.entity.js';
import { RefreshTokenEntity } from '../entities/refresh-token.entity.js';
import { SermonMarkEntity } from '../entities/sermon-mark.entity.js';
import { SermonPointEntity } from '../entities/sermon-point.entity.js';
import { SermonQuoteEntity } from '../entities/sermon-quote.entity.js';
import { SermonTakeawayEntity } from '../entities/sermon-takeaway.entity.js';
import { SermonVerseEntity } from '../entities/sermon-verse.entity.js';
import { SermonEntity } from '../entities/sermon.entity.js';
import { UserEntity } from '../entities/user.entity.js';
import { AudioChunksRepository } from '../repositories/audio-chunks.repository.js';
import { AuthIdentitiesRepository } from '../repositories/auth-identities.repository.js';
import { EmailOtpsRepository } from '../repositories/email-otps.repository.js';
import { RefreshTokensRepository } from '../repositories/refresh-tokens.repository.js';
import { SermonsRepository } from '../repositories/sermons.repository.js';
import { UsersRepository } from '../repositories/users.repository.js';

export const ENTITIES = [
    UserEntity,
    AuthIdentityEntity,
    EmailOtpEntity,
    RefreshTokenEntity,
    SermonEntity,
    SermonPointEntity,
    SermonVerseEntity,
    SermonQuoteEntity,
    SermonTakeawayEntity,
    SermonMarkEntity,
    AudioChunkEntity,
];

export const REPOSITORIES = [UsersRepository, AuthIdentitiesRepository, EmailOtpsRepository, RefreshTokensRepository, SermonsRepository, AudioChunksRepository];
