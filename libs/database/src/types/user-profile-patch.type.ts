import type { Translation } from '@app/contracts';

export type UserProfilePatch = Partial<{
    displayName: string | null;
    church: string | null;
    defaultPreacher: string | null;
    translation: Translation;
    deleteAudioAfterReady: boolean;
}>;
