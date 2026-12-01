import { Column, Entity, Index, JoinColumn, ManyToOne, type Relation } from 'typeorm';
import { BaseEntity } from './base.entity.js';
import { SermonEntity } from './sermon.entity.js';
import { UserEntity } from './user.entity.js';

@Entity('sermon_verses')
@Index('sermon_verses_sermon_id_idx', ['sermonId'])
@Index('sermon_verses_user_book_chapter_idx', ['userId', 'book', 'chapter'])
export class SermonVerseEntity extends BaseEntity {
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
    ref: string;

    @Column({ type: 'text' })
    book: string;

    @Column({ type: 'int' })
    chapter: number;

    @Column({ type: 'text' })
    display: string;

    @Column({ type: 'int', nullable: true })
    startMs: number | null;

    @Column({ type: 'int', nullable: true })
    endMs: number | null;

    @Column({ type: 'int' })
    position: number;
}
