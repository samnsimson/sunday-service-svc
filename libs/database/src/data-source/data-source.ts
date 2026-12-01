import { DataSource } from 'typeorm';
import { databaseConfig } from '@app/core/config/namespaces/database.config.js';
import { buildDataSourceOptions } from './build-data-source-options.util.js';

export default new DataSource(buildDataSourceOptions(databaseConfig()));
