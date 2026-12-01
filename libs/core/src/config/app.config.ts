import { registerAs } from '@nestjs/config';
import { IsIn } from 'class-validator';
import { Env } from './parse-env.js';

const NODE_ENVS = ['development', 'test', 'production'] as const;

class AppEnv {
    @IsIn(NODE_ENVS)
    NODE_ENV: (typeof NODE_ENVS)[number] = 'development';
}

export const appConfig = registerAs('appConfig', () => {
    const env = Env.parse('appConfig', AppEnv);
    return {
        nodeEnv: env.NODE_ENV,
        isProduction: env.NODE_ENV === 'production',
        isDevelopment: env.NODE_ENV === 'development',
        isTest: env.NODE_ENV === 'test',
    };
});
