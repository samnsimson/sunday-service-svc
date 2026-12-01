import { registerAs } from '@nestjs/config';
import { IsInt, IsString, Max, Min } from 'class-validator';
import { Env } from './parse-env.js';

class HttpEnv {
    @Env.toInt()
    @Min(1)
    @Max(65535)
    @IsInt()
    PORT = 3000;

    @Env.toList()
    @IsString({ each: true })
    CORS_ORIGINS: string[] = [];
}

export const httpConfig = registerAs('httpConfig', () => {
    const env = Env.parse('httpConfig', HttpEnv);
    return {
        port: env.PORT,
        corsOrigins: env.CORS_ORIGINS,
    };
});
