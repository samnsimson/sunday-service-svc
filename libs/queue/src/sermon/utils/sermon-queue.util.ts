export class SermonQueueUtils {
    static processSermonJobId(sermonId: string, attempt: number): string {
        return `${sermonId}-${attempt}`;
    }
}
