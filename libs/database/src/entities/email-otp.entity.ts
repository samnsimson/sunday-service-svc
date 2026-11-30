import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from './base.entity.js';

@Entity('email_otps')
@Index('email_otps_email_created_at_idx', ['email', 'createdAt'])
export class EmailOtpEntity extends BaseEntity {
    @Column({ type: 'citext' })
    email: string;

    @Column({ type: 'text' })
    codeHash: string;

    @Column({ type: 'timestamptz' })
    expiresAt: Date;

    @Column({ type: 'int', default: 0 })
    attempts: number;

    @Column({ type: 'timestamptz', nullable: true })
    consumedAt: Date | null;

    @Column({ type: 'inet', nullable: true })
    requestedIp: string | null;
}
