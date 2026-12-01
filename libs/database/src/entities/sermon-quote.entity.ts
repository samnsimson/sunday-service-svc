import { Column, Entity, Index, JoinColumn, ManyToOne, type Relation } from 'typeorm';
import { BaseEntity } from './base.entity.js';
import { SermonEntity } from './sermon.entity.js';
import { UserEntity } from './user.entity.js';

@Entity('sermon_quotes')
@Index('sermon_quotes_sermon_id_idx', ['sermonId'])
export class SermonQuoteEntity extends BaseEntity {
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

    @Column({ type: 'text' })
    text: string;

    @Column({ type: 'int', nullable: true })
    startMs: number | null;

    @Column({ type: 'boolean', default: false })
    markedByUser: boolean;
}
