import { hoursToMilliseconds } from 'date-fns';

export const ABANDONED_CHUNK_RETENTION_MS = hoursToMilliseconds(7 * 24);

export const ABANDONED_UPLOAD_IDLE_MS = hoursToMilliseconds(24);
