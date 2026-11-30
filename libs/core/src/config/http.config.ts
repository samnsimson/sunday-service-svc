import { registerAs } from '@nestjs/config';
import { IsInt, IsString, Max, Min } from 'class-validator';
import { parseEnv, ToInt, ToList } from './parse-env.js';

class HttpEnv {
    @ToInt()
    @Min(1)
    @Max(65535)
    @IsInt()
    PORT = 3000;

    @ToList()
    @IsString({ each: true })
    CORS_ORIGINS: string[] = [];
}

export const httpConfig = registerAs('httpConfig', () => {
    const env = parseEnv('httpConfig', HttpEnv);
    return {
        port: env.PORT,
        corsOrigins: env.CORS_ORIGINS,
    };
});
