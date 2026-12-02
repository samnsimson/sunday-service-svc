import { type QueueOptions, UnrecoverableError } from 'bullmq';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import type { QueueRole } from '../types/queue-role.type.js';

export class QueueUtils {
    static connectionFor(role: QueueRole, url: string): QueueOptions['connection'] {
        return role === 'producer' ? { url, maxRetriesPerRequest: 1 } : { url };
    }

    static async parseJobData<T extends object>(cls: new () => T, data: unknown): Promise<T> {
        const instance = plainToInstance(cls, data);
        const errors = await validate(instance, { whitelist: true, forbidNonWhitelisted: true });
        if (errors.length > 0) {
            const fields = errors.map((e) => e.property).join(', ');
            throw new UnrecoverableError(`Invalid ${cls.name} payload: ${fields}`);
        }
        return instance;
    }
}
