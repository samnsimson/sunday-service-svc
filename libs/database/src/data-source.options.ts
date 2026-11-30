import type { DataSourceOptions } from 'typeorm';
import { ENTITIES } from './entities/index.js';
import { MIGRATIONS } from './migrations/index.js';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';

export interface DatabaseConnectionConfig {
    url: string;
    logging: boolean;
}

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
