import { Column, Entity, Index, JoinColumn, ManyToOne, type Relation } from 'typeorm';
import type { HighlightRange } from '../types/highlight-range.type.js';
import { BaseEntity } from './base.entity.js';
import { SermonEntity } from './sermon.entity.js';
import { UserEntity } from './user.entity.js';

@Entity('sermon_points')
@Index('sermon_points_sermon_id_idx', ['sermonId'])
export class SermonPointEntity extends BaseEntity {
    @Column({ type: 'uuid' })
    sermonId: string;

    @ManyToOne(() => SermonEntity, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'sermon_id' })
    sermon?: Relation<SermonEntity>;

    @Column({ type: 'uuid' })
    userId: string;

    @ManyToOne(() => UserEntity, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' })
    user?: Relation<UserEntity>;

    @Column({ type: 'int' })
    position: number;

    @Column({ type: 'text' })
    text: string;

    @Column({ type: 'text', nullable: true })
    aiText: string | null;

    @Column({ type: 'jsonb', default: () => "'[]'" })
    highlights: HighlightRange[];

    @Column({ type: 'int', nullable: true })
    startMs: number | null;

    @Column({ type: 'text', array: true, default: () => "'{}'" })
    verseRefs: string[];

    @Column({ type: 'timestamptz', nullable: true })
    editedAt: Date | null;
}
