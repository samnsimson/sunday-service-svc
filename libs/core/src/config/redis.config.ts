import { registerAs } from '@nestjs/config';
import { z } from 'zod';
import { parseEnv } from './parse-env.js';

const RedisEnvSchema = z.object({
    REDIS_URL: z.url({ protocol: /^rediss?$/, error: 'must be a redis:// or rediss:// URL' }),
});

export const redisConfig = registerAs('redisConfig', () => {
    const env = parseEnv('redisConfig', RedisEnvSchema);
    return { url: env.REDIS_URL };
});
