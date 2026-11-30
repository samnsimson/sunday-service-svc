import { z } from 'zod';

/** Every id in a path is validated as a UUID before it reaches a service. */
export const UuidSchema = z.uuid();

export const UuidParamSchema = z.object({ id: UuidSchema });
export type UuidParam = z.infer<typeof UuidParamSchema>;

/** Cursor pagination: `?cursor=&limit=` (max 50). */
export const PAGE_LIMIT_MAX = 50;
export const PAGE_LIMIT_DEFAULT = 20;

export const PaginationQuerySchema = z.object({
    cursor: z.string().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(PAGE_LIMIT_MAX).default(PAGE_LIMIT_DEFAULT),
});
export type PaginationQuery = z.infer<typeof PaginationQuerySchema>;

export const pageSchema = <T extends z.ZodType>(item: T) =>
    z.object({
        items: z.array(item),
        nextCursor: z.string().nullable(),
    });
export type Page<T> = { items: T[]; nextCursor: string | null };
