import { registerAs } from '@nestjs/config';
import { z } from 'zod';
import { parseEnv } from './parse-env.js';

const AppEnvSchema = z.object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
});

export const appConfig = registerAs('appConfig', () => {
    const env = parseEnv('appConfig', AppEnvSchema);
    return {
        nodeEnv: env.NODE_ENV,
        isProduction: env.NODE_ENV === 'production',
        isDevelopment: env.NODE_ENV === 'development',
        isTest: env.NODE_ENV === 'test',
    };
});
