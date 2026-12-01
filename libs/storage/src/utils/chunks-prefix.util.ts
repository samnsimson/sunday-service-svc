import { sermonPrefix } from './sermon-prefix.util.js';

export const chunksPrefix = (userId: string, sermonId: string) => `${sermonPrefix(userId, sermonId)}chunks/`;
