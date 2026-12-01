import type { LibraryCursor } from '@app/database';

export function encodeLibraryCursor({ recordedAt, id }: LibraryCursor): string {
    return Buffer.from(`${recordedAt.toISOString()}|${id}`).toString('base64url');
}
