export const PAGE_LIMIT_MAX = 50;
export const PAGE_LIMIT_DEFAULT = 20;

export interface Page<T> {
    items: T[];
    nextCursor: string | null;
}
