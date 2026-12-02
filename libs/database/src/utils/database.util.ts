import { type DataSourceOptions, QueryFailedError } from 'typeorm';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';
import { ENTITIES } from '../constants/database.constant.js';
import { MIGRATIONS } from '../migrations/index.js';
import type { DatabaseConnectionConfig } from '../types/database-connection-config.type.js';

const UNIQUE_VIOLATION = '23505';

export class DatabaseUtils {
    static buildDataSourceOptions({ url, logging }: DatabaseConnectionConfig): DataSourceOptions {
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

    static isUniqueViolation(err: unknown): boolean {
        return err instanceof QueryFailedError && (err.driverError as { code?: string } | undefined)?.code === UNIQUE_VIOLATION;
    }
}
