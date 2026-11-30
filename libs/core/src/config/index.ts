import type { ConfigType } from '@nestjs/config';
import { appConfig } from './app.config.js';
import { databaseConfig } from './database.config.js';
import { httpConfig } from './http.config.js';
import { observeConfig } from './observe.config.js';
import { redisConfig } from './redis.config.js';

export * from './app.config.js';
export * from './database.config.js';
export * from './http.config.js';
export * from './observe.config.js';
export * from './parse-env.js';
export * from './redis.config.js';

/** Every config domain, loaded by CoreModule. Later phases add theirs (auth, storage, ai, …). */
export const CONFIGS = [appConfig, httpConfig, databaseConfig, redisConfig, observeConfig];

/**
 * The shape of the whole config, for typed reads:
 *
 *   constructor(private readonly config: ConfigService<AppConfig, true>) {}
 *   const { url } = this.config.get('databaseConfig', { infer: true });
 */
export interface AppConfig {
    appConfig: ConfigType<typeof appConfig>;
    httpConfig: ConfigType<typeof httpConfig>;
    databaseConfig: ConfigType<typeof databaseConfig>;
    redisConfig: ConfigType<typeof redisConfig>;
    observeConfig: ConfigType<typeof observeConfig>;
}
