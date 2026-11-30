import type { ConfigType } from '@nestjs/config';
import { appConfig } from './app.config.js';
import type { authConfig } from './auth.config.js';
import { databaseConfig } from './database.config.js';
import { httpConfig } from './http.config.js';
import type { mailConfig } from './mail.config.js';
import { observeConfig } from './observe.config.js';
import { redisConfig } from './redis.config.js';

export * from './app-config.service.js';
export * from './app.config.js';
export * from './auth.config.js';
export * from './database.config.js';
export * from './http.config.js';
export * from './mail.config.js';
export * from './observe.config.js';
export * from './parse-env.js';
export * from './redis.config.js';

export const CONFIGS = [appConfig, httpConfig, databaseConfig, redisConfig, observeConfig];

export interface AppConfig {
    appConfig: ConfigType<typeof appConfig>;
    httpConfig: ConfigType<typeof httpConfig>;
    databaseConfig: ConfigType<typeof databaseConfig>;
    redisConfig: ConfigType<typeof redisConfig>;
    observeConfig: ConfigType<typeof observeConfig>;
    authConfig: ConfigType<typeof authConfig>;
    mailConfig: ConfigType<typeof mailConfig>;
}
