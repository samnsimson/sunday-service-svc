export function pointEditedAt(aiText: string | null, text: string, now: Date): Date | null {
    return aiText === null || aiText === text ? null : now;
}
