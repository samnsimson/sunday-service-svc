import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Marks a route as reachable without a Bearer token. The global JWT guard
 * that honours it arrives in B1.
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
