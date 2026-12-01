import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { StorageModule as NestStorageModule, S3Disk } from '@nestjs/storage';
import { AppConfigService, storageConfig } from '@app/core';
import { AUDIO_DISK } from './constants/audio-disk.constant.js';
import { StorageService } from './storage.service.js';

@Module({
    imports: [
        ConfigModule.forFeature(storageConfig),
        NestStorageModule.forRootAsync({
            imports: [ConfigModule.forFeature(storageConfig)],
            inject: [AppConfigService],
            useFactory: (config: AppConfigService) => {
                const { endpoint, region, bucket, accessKeyId, secretAccessKey, forcePathStyle } = config.get('storageConfig');
                return {
                    default: AUDIO_DISK,
                    disks: { [AUDIO_DISK]: new S3Disk({ bucket, region, endpoint, forcePathStyle, credentials: { accessKeyId, secretAccessKey } }) },
                };
            },
        }),
    ],
    providers: [StorageService],
    exports: [StorageService],
})
export class StorageModule {}
