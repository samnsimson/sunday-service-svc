import { Module } from '@nestjs/common';
import type { ExecutionContext } from '@nestjs/common';
import { minutesToMilliseconds } from 'date-fns';
import { ThrottlerModule, type ThrottlerOptions } from '@nestjs/throttler';
import type { Redis } from 'ioredis';
import { REDIS_CLIENT } from '@app/core';
import { OTP_START_THROTTLE } from '../../modules/auth/constants/otp-start-throttle.constant.js';
import { PASSWORD_SIGN_IN_THROTTLE } from '../../modules/auth/constants/password-sign-in-throttle.constant.js';
import { CHUNK_PRESIGN_THROTTLE } from '../../modules/uploads/constants/chunk-presign-throttle.constant.js';
import { RedisThrottlerStorage } from './redis-throttler.storage.js';

type TrackedRequest = { ip?: string; user?: { id?: string }; body?: { email?: unknown }; params?: { id?: string } };

const notOtpStart = (ctx: ExecutionContext) => !Reflect.getMetadata(OTP_START_THROTTLE, ctx.getHandler());
const notPasswordSignIn = (ctx: ExecutionContext) => !Reflect.getMetadata(PASSWORD_SIGN_IN_THROTTLE, ctx.getHandler());
const notChunkPresign = (ctx: ExecutionContext) => !Reflect.getMetadata(CHUNK_PRESIGN_THROTTLE, ctx.getHandler());
const emailTracker = (req: TrackedRequest) =>
    typeof req.body?.email === 'string' ? `email:${req.body.email.trim().toLowerCase()}` : `ip:${req.ip ?? 'unknown'}`;
const ipTracker = (req: TrackedRequest) => `ip:${req.ip ?? 'unknown'}`;
const sermonTracker = (req: TrackedRequest) => `sermon:${req.params?.id ?? 'unknown'}`;
const defaultTracker = (req: TrackedRequest) => (req.user?.id ? `user:${req.user.id}` : ipTracker(req));

// SPEC-GAP: password sign-in limits aren't specified. 10 per 15 min per email, 30 per hour per IP.
const THROTTLERS: ThrottlerOptions[] = [
    { name: 'default', ttl: minutesToMilliseconds(1), limit: 120 },
    { name: 'otpEmail', ttl: minutesToMilliseconds(10), limit: 3, skipIf: notOtpStart, getTracker: emailTracker },
    { name: 'otpIp', ttl: minutesToMilliseconds(60), limit: 10, skipIf: notOtpStart, getTracker: ipTracker },
    { name: 'passwordEmail', ttl: minutesToMilliseconds(15), limit: 10, skipIf: notPasswordSignIn, getTracker: emailTracker },
    { name: 'passwordIp', ttl: minutesToMilliseconds(60), limit: 30, skipIf: notPasswordSignIn, getTracker: ipTracker },
    { name: 'chunkPresign', ttl: minutesToMilliseconds(1), limit: 60, skipIf: notChunkPresign, getTracker: sermonTracker },
];

@Module({
    imports: [
        ThrottlerModule.forRootAsync({
            inject: [REDIS_CLIENT],
            useFactory: (redis: Redis) => ({ storage: new RedisThrottlerStorage(redis), getTracker: defaultTracker, throttlers: THROTTLERS }),
        }),
    ],
})
export class ThrottlingModule {}
