import { Injectable } from '@nestjs/common';
import { InjectDisk, StorageDisk, StorageFileNotFoundError } from '@nestjs/storage';
import { addMinutes } from 'date-fns';
import { AUDIO_DISK } from './constants/audio-disk.constant.js';
import { PRESIGN_TTL_MINUTES } from './constants/presign-ttl-minutes.constant.js';
import type { PresignedDownload } from './types/presigned-download.type.js';
import type { PresignedUpload } from './types/presigned-upload.type.js';
import type { StoredObject } from './types/stored-object.type.js';

@Injectable()
export class StorageService {
    constructor(@InjectDisk(AUDIO_DISK) private readonly disk: StorageDisk) {}

    async presignPut(key: string, { contentType, contentLength }: { contentType: string; contentLength: number }): Promise<PresignedUpload> {
        const { url, headers, expiresAt } = await this.disk.signedUpload(key, { contentType, contentLength, expiresIn: `${PRESIGN_TTL_MINUTES}m` });
        return { url, headers, expiresAt };
    }

    async presignGet(key: string): Promise<PresignedDownload> {
        const expiresAt = addMinutes(new Date(), PRESIGN_TTL_MINUTES);
        return { url: await this.disk.signedUrl(key, { expiresIn: `${PRESIGN_TTL_MINUTES}m` }), expiresAt };
    }

    async head(key: string): Promise<StoredObject | null> {
        try {
            const { size, contentType } = await this.disk.stat(key);
            return { size, contentType };
        } catch (error) {
            if (error instanceof StorageFileNotFoundError) return null;
            throw error;
        }
    }

    async delete(keys: string[]): Promise<void> {
        if (keys.length) await this.disk.delete(keys);
    }

    async deletePrefix(prefix: string): Promise<number> {
        const keys: string[] = [];
        for await (const entry of this.disk.listAll({ prefix })) keys.push(entry.key);
        await this.delete(keys);
        return keys.length;
    }

    async copy(from: string, to: string): Promise<void> {
        await this.disk.copy(from, to);
    }
}
