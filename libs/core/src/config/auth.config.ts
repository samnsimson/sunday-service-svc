import { registerAs } from '@nestjs/config';
import { secondsInDay, secondsInHour, secondsInMinute } from 'date-fns/constants';
import { IsDefined, IsInt, IsString, Matches, Max, Min, MinLength } from 'class-validator';
import { Env } from './parse-env.js';

const DURATION = /^(\d+)([smhd])$/;
const UNIT_SECONDS = { s: 1, m: secondsInMinute, h: secondsInHour, d: secondsInDay } as const;

export function durationToSeconds(value: string): number {
    const match = DURATION.exec(value);
    if (!match) throw new Error(`Invalid duration "${value}"`);
    return Number(match[1]) * UNIT_SECONDS[match[2] as keyof typeof UNIT_SECONDS];
}

const SECRET_MESSAGE = '$property must be at least 32 characters (use 32+ random bytes)';

class AuthEnv {
    @MinLength(32, { message: SECRET_MESSAGE })
    @IsString()
    @IsDefined({ message: '$property is required' })
    JWT_ACCESS_SECRET!: string;

    // SPEC-GAP: verifying with JWT_ACCESS_SECRET_PREVIOUS during a rotation window is "later" (7.3).
    @Matches(DURATION, { message: 'JWT_ACCESS_TTL must look like 15m, 900s, 1h' })
    JWT_ACCESS_TTL = '15m';

    @IsString()
    JWT_ISSUER = 'selah-api';

    @IsString()
    JWT_AUDIENCE = 'selah-app';

    @Env.toInt()
    @Min(1)
    @Max(365)
    @IsInt()
    REFRESH_TOKEN_TTL_DAYS = 30;

    @MinLength(32, { message: SECRET_MESSAGE })
    @IsString()
    @IsDefined({ message: '$property is required' })
    OTP_HMAC_SECRET!: string;

    @Env.toInt()
    @Min(1)
    @Max(60)
    @IsInt()
    OTP_TTL_MINUTES = 10;

    @Env.toList()
    @IsString({ each: true })
    APPLE_BUNDLE_IDS: string[] = [];

    @Env.toList()
    @IsString({ each: true })
    GOOGLE_CLIENT_IDS: string[] = [];
}

export const authConfig = registerAs('authConfig', () => {
    const env = Env.parse('authConfig', AuthEnv);
    return {
        accessSecret: env.JWT_ACCESS_SECRET,
        accessTtlSeconds: durationToSeconds(env.JWT_ACCESS_TTL),
        issuer: env.JWT_ISSUER,
        audience: env.JWT_AUDIENCE,
        refreshTtlDays: env.REFRESH_TOKEN_TTL_DAYS,
        otpHmacSecret: env.OTP_HMAC_SECRET,
        otpTtlMinutes: env.OTP_TTL_MINUTES,
        appleBundleIds: env.APPLE_BUNDLE_IDS,
        googleClientIds: env.GOOGLE_CLIENT_IDS,
    };
});
