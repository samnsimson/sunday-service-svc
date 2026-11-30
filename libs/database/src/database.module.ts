import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule, getDataSourceToken } from '@nestjs/typeorm';
import { ClsPluginTransactional } from '@nestjs-cls/transactional';
import { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';
import { ClsModule } from 'nestjs-cls';
import type { AppConfig } from '@app/core';
import { buildDataSourceOptions } from './data-source.options.js';
import { ENTITIES } from './entities/index.js';
import { REPOSITORIES } from './repositories/index.js';

@Global()
@Module({
    imports: [
        TypeOrmModule.forRootAsync({
            inject: [ConfigService],
            useFactory: (config: ConfigService<AppConfig, true>) => ({
                ...buildDataSourceOptions(config.get('databaseConfig', { infer: true })),
                retryAttempts: config.get('appConfig.isProduction', { infer: true }) ? 10 : 2,
                retryDelay: 1000,
            }),
        }),
        TypeOrmModule.forFeature(ENTITIES),
        ClsModule.registerPlugins([
            new ClsPluginTransactional({
                adapter: new TransactionalAdapterTypeOrm({
                    dataSourceToken: getDataSourceToken(),
                }),
            }),
        ]),
    ],
    providers: [...REPOSITORIES],
    exports: [TypeOrmModule, ...REPOSITORIES],
})
export class DatabaseModule {}
