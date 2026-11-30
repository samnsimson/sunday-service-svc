// Entry point for the TypeORM CLI only (`bun run migration:*`). The apps use DatabaseModule.
// The CLI runs outside Nest, so it calls the databaseConfig factory directly (same Zod validation).
import { DataSource } from 'typeorm';
import { databaseConfig } from '@app/core/config/database.config.js';
import { buildDataSourceOptions } from './data-source.options.js';

export default new DataSource(buildDataSourceOptions(databaseConfig()));
