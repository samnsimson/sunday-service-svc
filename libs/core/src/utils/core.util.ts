export class CoreUtils {
    static toMs(duration: number): number {
        return Math.round(duration * 100) / 100;
    }
}
