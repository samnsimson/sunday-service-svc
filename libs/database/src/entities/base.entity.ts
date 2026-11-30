import { CreateDateColumn, DeleteDateColumn, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

/**
 * Default fields for every table: a `gen_random_uuid()` primary key, `timestamptz`
 * create/update stamps and `deleted_at` (every entity is soft-deletable).
 * Not TypeORM's active-record `BaseEntity`: no `save()` on instances; persistence
 * goes through repositories.
 */
export abstract class BaseEntity {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @CreateDateColumn({ type: 'timestamptz' })
    createdAt: Date;

    @UpdateDateColumn({ type: 'timestamptz' })
    updatedAt: Date;

    @DeleteDateColumn({ type: 'timestamptz', nullable: true })
    deletedAt: Date | null;
}
