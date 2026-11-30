import { Injectable } from '@nestjs/common';
import { TransactionHost } from '@nestjs-cls/transactional';
import type { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';
import { IsNull } from 'typeorm';
import type { OtpPurpose } from '@app/contracts';
import { EmailOtpEntity } from '../entities/email-otp.entity.js';
import { BaseRepository } from './base.repository.js';

@Injectable()
export class EmailOtpsRepository extends BaseRepository<EmailOtpEntity> {
    constructor(txHost: TransactionHost<TransactionalAdapterTypeOrm>) {
        super(txHost, EmailOtpEntity);
    }

    async supersedeUnconsumed(email: string, purpose: OtpPurpose): Promise<void> {
        await this.repo.softDelete({ email, purpose, consumedAt: IsNull() });
    }

    create(otp: { email: string; purpose: OtpPurpose; codeHash: string; expiresAt: Date; requestedIp: string | null }): Promise<EmailOtpEntity> {
        return this.repo.save(this.repo.create(otp));
    }

    findLatestUnconsumed(email: string, purpose: OtpPurpose): Promise<EmailOtpEntity | null> {
        return this.repo.findOne({ where: { email, purpose, consumedAt: IsNull() }, order: { createdAt: 'DESC' } });
    }

    async registerAttempt(id: string, maxAttempts: number): Promise<number | null> {
        const result = await this.repo
            .createQueryBuilder()
            .update()
            .set({ attempts: () => 'attempts + 1' })
            .where('id = :id AND attempts < :maxAttempts AND consumed_at IS NULL AND deleted_at IS NULL', { id, maxAttempts })
            .returning(['attempts'])
            .execute();
        const rows = result.raw as { attempts: number }[];
        return rows[0]?.attempts ?? null;
    }

    async consume(id: string): Promise<boolean> {
        const result = await this.repo.update({ id, consumedAt: IsNull() }, { consumedAt: new Date() });
        return (result.affected ?? 0) > 0;
    }

    async purgeOlderThan(before: Date): Promise<number> {
        const result = await this.repo.createQueryBuilder().delete().where('created_at < :before', { before }).execute();
        return result.affected ?? 0;
    }
}
