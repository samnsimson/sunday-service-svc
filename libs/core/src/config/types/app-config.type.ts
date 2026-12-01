import type { ConfigType } from '@nestjs/config';
import type { appConfig } from '../namespaces/app.config.js';
import type { authConfig } from '../namespaces/auth.config.js';
import type { databaseConfig } from '../namespaces/database.config.js';
import type { httpConfig } from '../namespaces/http.config.js';
import type { mailConfig } from '../namespaces/mail.config.js';
import type { observeConfig } from '../namespaces/observe.config.js';
import type { redisConfig } from '../namespaces/redis.config.js';
import type { storageConfig } from '../namespaces/storage.config.js';

export interface AppConfig {
    appConfig: ConfigType<typeof appConfig>;
    httpConfig: ConfigType<typeof httpConfig>;
    databaseConfig: ConfigType<typeof databaseConfig>;
    redisConfig: ConfigType<typeof redisConfig>;
    observeConfig: ConfigType<typeof observeConfig>;
    authConfig: ConfigType<typeof authConfig>;
    mailConfig: ConfigType<typeof mailConfig>;
    storageConfig: ConfigType<typeof storageConfig>;
}
