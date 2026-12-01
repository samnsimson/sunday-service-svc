import { chunksPrefix } from './chunks-prefix.util.js';

export const chunkKey = (userId: string, sermonId: string, index: number) => `${chunksPrefix(userId, sermonId)}${String(index).padStart(4, '0')}.m4a`;
