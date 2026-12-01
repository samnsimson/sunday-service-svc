import { registerAs } from '@nestjs/config';
import { IsBoolean, IsDefined, IsUrl } from 'class-validator';
import { Env } from './parse-env.js';

class DatabaseEnv {
    @IsUrl({ protocols: ['postgres', 'postgresql'], require_protocol: true, require_tld: false }, { message: 'DATABASE_URL must be a postgres:// URL' })
    @IsDefined({ message: '$property is required' })
    DATABASE_URL!: string;

    @Env.toBool()
    @IsBoolean()
    DATABASE_LOGGING = false;
}

export const databaseConfig = registerAs('databaseConfig', () => {
    const env = Env.parse('databaseConfig', DatabaseEnv);
    return {
        url: env.DATABASE_URL,
        logging: env.DATABASE_LOGGING,
    };
});
