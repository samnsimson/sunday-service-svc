import { registerAs } from '@nestjs/config';
import { IsDefined, IsUrl } from 'class-validator';
import { parseEnv } from './parse-env.js';

class RedisEnv {
    @IsUrl({ protocols: ['redis', 'rediss'], require_protocol: true, require_tld: false }, { message: 'REDIS_URL must be a redis:// or rediss:// URL' })
    @IsDefined({ message: '$property is required' })
    REDIS_URL!: string;
}

export const redisConfig = registerAs('redisConfig', () => {
    const env = parseEnv('redisConfig', RedisEnv);
    return {
        url: env.REDIS_URL,
    };
});
