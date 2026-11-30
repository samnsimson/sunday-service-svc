import { registerAs } from '@nestjs/config';
import { z } from 'zod';
import { parseEnv } from './parse-env.js';

const DatabaseEnvSchema = z.object({
    DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/, error: 'must be a postgres:// URL' }),
    DATABASE_LOGGING: z.stringbool().default(false),
});

export const databaseConfig = registerAs('databaseConfig', () => {
    const env = parseEnv('databaseConfig', DatabaseEnvSchema);
    return { url: env.DATABASE_URL, logging: env.DATABASE_LOGGING };
});
