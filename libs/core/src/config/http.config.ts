import { registerAs } from '@nestjs/config';
import { z } from 'zod';
import { commaList, parseEnv } from './parse-env.js';

const HttpEnvSchema = z.object({
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    CORS_ORIGINS: commaList,
});

export const httpConfig = registerAs('httpConfig', () => {
    const env = parseEnv('httpConfig', HttpEnvSchema);
    return { port: env.PORT, corsOrigins: env.CORS_ORIGINS };
});
