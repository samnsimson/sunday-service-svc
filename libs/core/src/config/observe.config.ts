import { registerAs } from '@nestjs/config';
import { IsOptional, IsString } from 'class-validator';
import { parseEnv } from './parse-env.js';

class ObserveEnv {
    @IsOptional()
    @IsString()
    OBSERVE_APP_KEY?: string;

    @IsOptional()
    @IsString()
    OBSERVE_APP_SECRET?: string;
}

export const observeConfig = registerAs('observeConfig', () => {
    const env = parseEnv('observeConfig', ObserveEnv);
    return {
        appKey: env.OBSERVE_APP_KEY,
        appSecret: env.OBSERVE_APP_SECRET,
    };
});
