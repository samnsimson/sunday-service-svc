import type { EntityTarget, ObjectLiteral, Repository } from 'typeorm';
import type { TypeOrmTransactionHost } from '../transactions.js';

/**
 * Base for every repository. `this.repo` resolves on each call from the CLS store:
 * inside `@Transactional()` / `withTransaction()` it is bound to that transaction,
 * otherwise to the default connection. Subclasses expose intention-revealing methods
 * (`findOwnedById(userId, id)`, …) and never return the raw TypeORM repository.
 *
 *   @Injectable()
 *   export class UsersRepository extends BaseRepository<UserEntity> {
 *       constructor(txHost: TransactionHost<TransactionalAdapterTypeOrm>) {
 *           super(txHost, UserEntity);
 *       }
 *   }
 */
export abstract class BaseRepository<E extends ObjectLiteral> {
    protected constructor(
        protected readonly txHost: TypeOrmTransactionHost,
        private readonly entity: EntityTarget<E>,
    ) {}

    protected get repo(): Repository<E> {
        return this.txHost.tx.getRepository(this.entity);
    }
}
