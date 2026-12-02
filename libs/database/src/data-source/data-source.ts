import { DataSource } from 'typeorm';
import { databaseConfig } from '@app/core/config/namespaces/database.config.js';
import { DatabaseUtils } from '../utils/database.util.js';

export default new DataSource(DatabaseUtils.buildDataSourceOptions(databaseConfig()));
