import { Global, Module } from '@nestjs/common';
import { TypeOrmModule, getDataSourceToken } from '@nestjs/typeorm';
import { ClsPluginTransactional } from '@nestjs-cls/transactional';
import { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';
import { ClsModule } from 'nestjs-cls';
import { AppConfigService } from '@app/core';
import { buildDataSourceOptions } from './data-source/build-data-source-options.util.js';
import { ENTITIES } from './constants/entities.constant.js';
import { REPOSITORIES } from './constants/repositories.constant.js';

@Global()
@Module({
    imports: [
        TypeOrmModule.forRootAsync({
            inject: [AppConfigService],
            useFactory: (config: AppConfigService) => ({
                ...buildDataSourceOptions(config.get('databaseConfig')),
                retryAttempts: config.get('appConfig.isProduction') ? 10 : 2,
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
