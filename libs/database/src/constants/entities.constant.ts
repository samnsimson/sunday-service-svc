import { AuthIdentityEntity } from '../entities/auth-identity.entity.js';
import { EmailOtpEntity } from '../entities/email-otp.entity.js';
import { RefreshTokenEntity } from '../entities/refresh-token.entity.js';
import { UserEntity } from '../entities/user.entity.js';

export const ENTITIES = [UserEntity, AuthIdentityEntity, EmailOtpEntity, RefreshTokenEntity];
