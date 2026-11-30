import type { UserEntity } from '@app/database';
import type { UserDto } from './dto/user.dto.js';

export function toUser(entity: UserEntity): UserDto {
    return {
        id: entity.id,
        email: entity.email,
        emailVerifiedAt: entity.emailVerifiedAt?.toISOString() ?? null,
        displayName: entity.displayName,
        church: entity.church,
        defaultPreacher: entity.defaultPreacher,
        translation: entity.translation,
        deleteAudioAfterReady: entity.deleteAudioAfterReady,
        createdAt: entity.createdAt.toISOString(),
    };
}
