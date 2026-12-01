import { Column, Entity, Index, JoinColumn, ManyToOne, type Relation } from 'typeorm';
import { SermonStatus } from '@app/contracts';
import type { TranscriptSegment } from '../types/transcript-segment.type.js';
import { BaseEntity } from './base.entity.js';
import { UserEntity } from './user.entity.js';

@Entity('sermons')
@Index('sermons_user_recorded_at_idx', { synchronize: false })
@Index('sermons_user_client_id_unique', ['userId', 'clientId'], { unique: true, where: '"client_id" IS NOT NULL' })
export class SermonEntity extends BaseEntity {
    @Column({ type: 'uuid' })
    userId: string;

    @ManyToOne(() => UserEntity, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' })
    user?: Relation<UserEntity>;

    // SPEC-GAP: 6.2 has no column for POST /v1/sermons' clientId; it makes the create idempotent per user.
    @Column({ type: 'text', nullable: true })
    clientId: string | null;

    @Column({ type: 'text', nullable: true })
    title: string | null;

    @Column({ type: 'text', nullable: true })
    preacher: string | null;

    @Column({ type: 'text', nullable: true })
    church: string | null;

    @Column({ type: 'text', nullable: true })
    series: string | null;

    @Column({ type: 'text', nullable: true })
    mainPassage: string | null;

    @Column({ type: 'timestamptz' })
    recordedAt: Date;

    @Column({ type: 'int', nullable: true })
    durationMs: number | null;

    @Column({ type: 'enum', enum: Object.values(SermonStatus), enumName: 'sermon_status', default: SermonStatus.RECORDING })
    status: SermonStatus;

    @Column({ type: 'text', nullable: true })
    failedStep: string | null;

    @Column({ type: 'text', nullable: true })
    errorCode: string | null;

    @Column({ type: 'text', nullable: true })
    summary: string | null;

    @Column({ type: 'text', nullable: true })
    summaryAi: string | null;

    @Column({ type: 'text', nullable: true })
    audioKey: string | null;

    @Column({ type: 'jsonb', nullable: true, select: false })
    transcript?: TranscriptSegment[] | null;

    @Column({ type: 'int', nullable: true })
    sermonStartMs: number | null;

    @Column({ type: 'int', nullable: true })
    sermonEndMs: number | null;

    @Index('sermons_search_vector_idx', { synchronize: false })
    @Column({ type: 'tsvector', nullable: true, select: false })
    searchVector?: string | null;

    @Column({ type: 'int', default: 0 })
    processingAttempts: number;
}
