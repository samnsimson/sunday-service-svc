import { Check, Column, Entity, Index, JoinColumn, ManyToOne, type Relation } from 'typeorm';
import type { AuthProvider } from '@app/contracts';
import { BaseEntity } from './base.entity.js';
import { UserEntity } from './user.entity.js';

@Entity('auth_identities')
@Index('auth_identities_provider_subject_unique', ['provider', 'providerSubject'], { unique: true, where: '"deleted_at" IS NULL' })
@Check('auth_identities_provider_check', `"provider" IN ('apple', 'google', 'email')`)
export class AuthIdentityEntity extends BaseEntity {
    @Index('auth_identities_user_id_idx')
    @Column({ type: 'uuid' })
    userId: string;

    @ManyToOne(() => UserEntity, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' })
    user?: Relation<UserEntity>;

    @Column({ type: 'text' })
    provider: AuthProvider;

    @Column({ type: 'text' })
    providerSubject: string;

    @Column({ type: 'citext', nullable: true })
    email: string | null;

    @Column({ type: 'timestamptz', default: () => 'now()' })
    lastUsedAt: Date;
}
