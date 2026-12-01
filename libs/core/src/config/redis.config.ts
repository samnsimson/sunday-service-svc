import { registerAs } from '@nestjs/config';
import { IsDefined, IsUrl } from 'class-validator';
import { Env } from './parse-env.js';

class RedisEnv {
    @IsUrl({ protocols: ['redis', 'rediss'], require_protocol: true, require_tld: false }, { message: 'REDIS_URL must be a redis:// or rediss:// URL' })
    @IsDefined({ message: '$property is required' })
    REDIS_URL!: string;
}

export const redisConfig = registerAs('redisConfig', () => {
    const env = Env.parse('redisConfig', RedisEnv);
    return {
        url: env.REDIS_URL,
    };
});
