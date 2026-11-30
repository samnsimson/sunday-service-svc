import { UserEntity } from './user.entity.js';

export * from './base.entity.js';
export * from './user.entity.js';

/** Every entity, listed explicitly (the apps are bundled, so no glob loading). */
export const ENTITIES = [UserEntity];
