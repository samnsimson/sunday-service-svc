import { registerAs } from '@nestjs/config';
import { z } from 'zod';
import { parseEnv } from './parse-env.js';

const ObserveEnvSchema = z.object({
    OBSERVE_APP_KEY: z.string().min(1).optional(),
    OBSERVE_APP_SECRET: z.string().min(1).optional(),
});

export const observeConfig = registerAs('observeConfig', () => {
    const env = parseEnv('observeConfig', ObserveEnvSchema);
    return { appKey: env.OBSERVE_APP_KEY, appSecret: env.OBSERVE_APP_SECRET };
});
