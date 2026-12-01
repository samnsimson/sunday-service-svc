import { Column, Entity, Index, JoinColumn, ManyToOne, type Relation } from 'typeorm';
import { BaseEntity } from './base.entity.js';
import { SermonEntity } from './sermon.entity.js';
import { UserEntity } from './user.entity.js';

@Entity('sermon_takeaways')
@Index('sermon_takeaways_sermon_id_idx', ['sermonId'])
export class SermonTakeawayEntity extends BaseEntity {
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

    @Column({ type: 'boolean', default: false })
    done: boolean;

    @Column({ type: 'int' })
    position: number;
}
