import { sermonPrefix } from './sermon-prefix.util.js';

export const audioKey = (userId: string, sermonId: string) => `${sermonPrefix(userId, sermonId)}audio.m4a`;
