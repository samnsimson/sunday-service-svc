import { Column, Entity, Index, JoinColumn, ManyToOne, type Relation } from 'typeorm';
import { BaseEntity } from './base.entity.js';
import { SermonEntity } from './sermon.entity.js';

@Entity('audio_chunks')
@Index('audio_chunks_sermon_id_index_unique', ['sermonId', 'index'], { unique: true })
export class AudioChunkEntity extends BaseEntity {
    @Column({ type: 'uuid' })
    sermonId: string;

    @ManyToOne(() => SermonEntity, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'sermon_id' })
    sermon?: Relation<SermonEntity>;

    @Column({ type: 'int' })
    index: number;

    @Column({ type: 'text' })
    storageKey: string;

    @Column({ type: 'text' })
    contentType: string;

    @Column({ type: 'int' })
    sizeBytes: number;

    @Column({ type: 'int', nullable: true })
    durationMs: number | null;

    @Column({ type: 'timestamptz', nullable: true })
    uploadedAt: Date | null;
}
