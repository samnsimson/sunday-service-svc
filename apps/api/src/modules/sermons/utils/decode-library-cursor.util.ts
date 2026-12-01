import { isUUID } from 'class-validator';
import type { LibraryCursor } from '@app/database';
import { invalidField } from '../../../common/utils/invalid-field.util.js';

export function decodeLibraryCursor(cursor: string): LibraryCursor {
    const [at, id, ...rest] = Buffer.from(cursor, 'base64url').toString('utf8').split('|');
    const recordedAt = new Date(at);
    if (rest.length || !id || !isUUID(id) || Number.isNaN(recordedAt.getTime())) throw invalidField('cursor', 'cursor is invalid');
    return { recordedAt, id };
}
