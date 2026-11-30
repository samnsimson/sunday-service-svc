import { registerAs } from '@nestjs/config';
import { IsBoolean, IsDefined, IsUrl } from 'class-validator';
import { parseEnv, ToBool } from './parse-env.js';

class DatabaseEnv {
    @IsUrl({ protocols: ['postgres', 'postgresql'], require_protocol: true, require_tld: false }, { message: 'DATABASE_URL must be a postgres:// URL' })
    @IsDefined({ message: '$property is required' })
    DATABASE_URL!: string;

    @ToBool()
    @IsBoolean()
    DATABASE_LOGGING = false;
}

export const databaseConfig = registerAs('databaseConfig', () => {
    const env = parseEnv('databaseConfig', DatabaseEnv);
    return {
        url: env.DATABASE_URL,
        logging: env.DATABASE_LOGGING,
    };
});
