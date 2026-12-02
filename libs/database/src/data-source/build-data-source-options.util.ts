import type { DataSourceOptions } from 'typeorm';
import { ENTITIES } from '../constants/database.constant.js';
import { MIGRATIONS } from '../migrations/index.js';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';
import type { DatabaseConnectionConfig } from '../types/database-connection-config.type.js';

export function buildDataSourceOptions({ url, logging }: DatabaseConnectionConfig): DataSourceOptions {
    return {
        type: 'postgres',
        url,
        entities: ENTITIES,
        migrations: MIGRATIONS,
        migrationsTableName: 'typeorm_migrations',
        namingStrategy: new SnakeNamingStrategy(),
        uuidExtension: 'pgcrypto',
        synchronize: false,
        migrationsRun: false,
        logging: logging ? ['query', 'error', 'migration'] : ['error', 'migration'],
    };
}
