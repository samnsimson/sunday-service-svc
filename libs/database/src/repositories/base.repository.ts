import type { EntityTarget, ObjectLiteral, Repository } from 'typeorm';
import type { TypeOrmTransactionHost } from '../transactions.js';

export abstract class BaseRepository<E extends ObjectLiteral> {
    protected constructor(
        protected readonly txHost: TypeOrmTransactionHost,
        private readonly entity: EntityTarget<E>,
    ) {}

    protected get repo(): Repository<E> {
        return this.txHost.tx.getRepository(this.entity);
    }
}
