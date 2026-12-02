export class StorageUtils {
    static audioKey(userId: string, sermonId: string): string {
        return `${StorageUtils.sermonPrefix(userId, sermonId)}audio.m4a`;
    }

    static chunkKey(userId: string, sermonId: string, index: number): string {
        return `${StorageUtils.chunksPrefix(userId, sermonId)}${String(index).padStart(4, '0')}.m4a`;
    }

    static chunksPrefix(userId: string, sermonId: string): string {
        return `${StorageUtils.sermonPrefix(userId, sermonId)}chunks/`;
    }

    static sermonPrefix(userId: string, sermonId: string): string {
        return `users/${userId}/sermons/${sermonId}/`;
    }
}
