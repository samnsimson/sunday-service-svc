import { Module } from '@nestjs/common';
import type { ExecutionContext } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import type { Redis } from 'ioredis';
import { REDIS_CLIENT } from '@app/core';
import { OTP_START_THROTTLE, PASSWORD_SIGN_IN_THROTTLE } from '../../modules/auth/decorators/otp-start-throttle.decorator.js';
import { RedisThrottlerStorage } from './redis-throttler.storage.js';

type TrackedRequest = { ip?: string; user?: { id?: string }; body?: { email?: unknown } };

const MINUTE = 60_000;
const notOtpStart = (ctx: ExecutionContext) => !Reflect.getMetadata(OTP_START_THROTTLE, ctx.getHandler());
const notPasswordSignIn = (ctx: ExecutionContext) => !Reflect.getMetadata(PASSWORD_SIGN_IN_THROTTLE, ctx.getHandler());
const emailTracker = (req: TrackedRequest) =>
    typeof req.body?.email === 'string' ? `email:${req.body.email.trim().toLowerCase()}` : `ip:${req.ip ?? 'unknown'}`;
const ipTracker = (req: TrackedRequest) => `ip:${req.ip ?? 'unknown'}`;

// SPEC-GAP: the 60/min/sermon presign limit arrives with the uploads module (B3).
@Module({
    imports: [
        ThrottlerModule.forRootAsync({
            inject: [REDIS_CLIENT],
            useFactory: (redis: Redis) => ({
                storage: new RedisThrottlerStorage(redis),
                getTracker: (req: TrackedRequest) => (req.user?.id ? `user:${req.user.id}` : `ip:${req.ip ?? 'unknown'}`),
                throttlers: [
                    { name: 'default', ttl: MINUTE, limit: 120 },
                    { name: 'otpEmail', ttl: 10 * MINUTE, limit: 3, skipIf: notOtpStart, getTracker: emailTracker },
                    { name: 'otpIp', ttl: 60 * MINUTE, limit: 10, skipIf: notOtpStart, getTracker: ipTracker },
                    // SPEC-GAP: password sign-in limits aren't specified. 10 per 15 min per email, 30 per hour per IP.
                    { name: 'passwordEmail', ttl: 15 * MINUTE, limit: 10, skipIf: notPasswordSignIn, getTracker: emailTracker },
                    { name: 'passwordIp', ttl: 60 * MINUTE, limit: 30, skipIf: notPasswordSignIn, getTracker: ipTracker },
                ],
            }),
        }),
    ],
})
export class ThrottlingModule {}
