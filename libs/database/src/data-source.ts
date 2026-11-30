import { DataSource } from 'typeorm';
import { databaseConfig } from '@app/core/config/database.config.js';
import { buildDataSourceOptions } from './data-source.options.js';

export default new DataSource(buildDataSourceOptions(databaseConfig()));
