import { hoursToMilliseconds } from 'date-fns';

export const ABANDONED_CHUNK_RETENTION_MS = hoursToMilliseconds(7 * 24);
