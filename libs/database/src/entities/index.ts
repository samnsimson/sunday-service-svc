import { AuthIdentityEntity } from './auth-identity.entity.js';
import { EmailOtpEntity } from './email-otp.entity.js';
import { RefreshTokenEntity } from './refresh-token.entity.js';
import { UserEntity } from './user.entity.js';

export * from './auth-identity.entity.js';
export * from './base.entity.js';
export * from './email-otp.entity.js';
export * from './refresh-token.entity.js';
export * from './user.entity.js';

export const ENTITIES = [UserEntity, AuthIdentityEntity, EmailOtpEntity, RefreshTokenEntity];
