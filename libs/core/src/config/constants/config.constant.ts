import { appConfig } from '../namespaces/app.config.js';
import { databaseConfig } from '../namespaces/database.config.js';
import { httpConfig } from '../namespaces/http.config.js';
import { observeConfig } from '../namespaces/observe.config.js';
import { redisConfig } from '../namespaces/redis.config.js';

export const CONFIGS = [appConfig, httpConfig, databaseConfig, redisConfig, observeConfig];

export const DURATION_PATTERN = /^(\d+)([smhd])$/;
