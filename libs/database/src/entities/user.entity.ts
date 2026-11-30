import { Check, Column, Entity } from 'typeorm';
import { Translation } from '@app/contracts';
import { BaseEntity } from './base.entity.js';

@Entity('users')
@Check('users_translation_check', `"translation" IN ('KJV', 'WEB')`)
export class UserEntity extends BaseEntity {
    @Column({ type: 'citext', unique: true, nullable: true })
    email: string | null;

    @Column({ type: 'timestamptz', nullable: true })
    emailVerifiedAt: Date | null;

    @Column({ type: 'text', nullable: true })
    displayName: string | null;

    @Column({ type: 'text', nullable: true })
    church: string | null;

    @Column({ type: 'text', nullable: true })
    defaultPreacher: string | null;

    @Column({ type: 'text', default: Translation.KJV })
    translation: Translation;

    @Column({ type: 'boolean', default: false })
    deleteAudioAfterReady: boolean;
}
