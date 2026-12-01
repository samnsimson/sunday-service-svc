import type { QueueOptions } from 'bullmq';
import type { QueueRole } from '../types/queue-role.type.js';

export function connectionFor(role: QueueRole, url: string): QueueOptions['connection'] {
    return role === 'producer' ? { url, maxRetriesPerRequest: 1 } : { url };
}
