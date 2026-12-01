import { registerAs } from '@nestjs/config';
import { IsBoolean, IsDefined, IsNotEmpty, IsOptional, IsString, IsUrl } from 'class-validator';
import { Env } from '../env/env.js';

class StorageEnv {
    @IsOptional()
    @IsUrl({ protocols: ['http', 'https'], require_protocol: true, require_tld: false }, { message: 'S3_ENDPOINT must be an http(s) URL' })
    S3_ENDPOINT?: string;

    @IsString()
    @IsNotEmpty()
    S3_REGION = 'us-east-1';

    @IsDefined({ message: '$property is required' })
    @IsString()
    @IsNotEmpty()
    S3_BUCKET!: string;

    @IsDefined({ message: '$property is required' })
    @IsString()
    @IsNotEmpty()
    S3_ACCESS_KEY_ID!: string;

    @IsDefined({ message: '$property is required' })
    @IsString()
    @IsNotEmpty()
    S3_SECRET_ACCESS_KEY!: string;

    @Env.toBool()
    @IsBoolean()
    S3_FORCE_PATH_STYLE = false;
}

export const storageConfig = registerAs('storageConfig', () => {
    const env = Env.parse('storageConfig', StorageEnv);
    return {
        endpoint: env.S3_ENDPOINT,
        region: env.S3_REGION,
        bucket: env.S3_BUCKET,
        accessKeyId: env.S3_ACCESS_KEY_ID,
        secretAccessKey: env.S3_SECRET_ACCESS_KEY,
        forcePathStyle: env.S3_FORCE_PATH_STYLE,
    };
});
