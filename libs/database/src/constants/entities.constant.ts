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
