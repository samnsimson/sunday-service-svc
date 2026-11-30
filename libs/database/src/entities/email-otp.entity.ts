import { Check, Column, Entity, Index } from 'typeorm';
import { OtpPurpose } from '@app/contracts';
import { BaseEntity } from './base.entity.js';

@Entity('email_otps')
@Index('email_otps_email_purpose_created_at_idx', ['email', 'purpose', 'createdAt'])
@Check('email_otps_purpose_check', `"purpose" IN ('sign_in', 'verify_email', 'reset_password')`)
export class EmailOtpEntity extends BaseEntity {
    @Column({ type: 'citext' })
    email: string;

    @Column({ type: 'text', default: OtpPurpose.SIGN_IN })
    purpose: OtpPurpose;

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
