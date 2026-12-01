import { Column, Entity, Index, JoinColumn, ManyToOne, type Relation } from 'typeorm';
import { BaseEntity } from './base.entity.js';
import { SermonEntity } from './sermon.entity.js';
import { UserEntity } from './user.entity.js';

@Entity('sermon_marks')
@Index('sermon_marks_sermon_id_idx', ['sermonId'])
export class SermonMarkEntity extends BaseEntity {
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
    atMs: number;

    @Column({ type: 'text', nullable: true })
    note: string | null;
}
