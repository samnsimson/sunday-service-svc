import { Column, Entity, Index, JoinColumn, ManyToOne, type Relation } from 'typeorm';
import { BaseEntity } from './base.entity.js';
import { UserEntity } from './user.entity.js';

@Entity('refresh_tokens')
export class RefreshTokenEntity extends BaseEntity {
    @Index('refresh_tokens_user_id_idx')
    @Column({ type: 'uuid' })
    userId: string;

    @ManyToOne(() => UserEntity, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' })
    user?: Relation<UserEntity>;

    @Index('refresh_tokens_family_id_idx')
    @Column({ type: 'uuid' })
    familyId: string;

    @Index('refresh_tokens_token_hash_unique', { unique: true })
    @Column({ type: 'text' })
    tokenHash: string;

    @Column({ type: 'timestamptz' })
    expiresAt: Date;

    @Column({ type: 'timestamptz', nullable: true })
    revokedAt: Date | null;

    @Column({ type: 'text', nullable: true })
    revokedReason: RefreshTokenRevokeReason | null;

    @Column({ type: 'uuid', nullable: true })
    replacedById: string | null;

    @Column({ type: 'text', nullable: true })
    userAgent: string | null;

    @Column({ type: 'inet', nullable: true })
    ip: string | null;

    @Column({ type: 'timestamptz', nullable: true })
    lastUsedAt: Date | null;
}

export type RefreshTokenRevokeReason = 'rotated' | 'reuse_detected' | 'logout' | 'logout_all' | 'account_deleted' | 'password_reset';
