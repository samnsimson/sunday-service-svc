import { TransactionHost } from '@nestjs-cls/transactional';
import type { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';

/**
 * Transactions live in the CLS (AsyncLocalStorage) store, so repositories join the
 * current one without an `EntityManager` being passed around.
 *
 * Declarative:
 *
 *   @Transactional()
 *   async signInWithIdentity(...) {
 *       const user = await this.users.create(...);      // same transaction
 *       await this.identities.link(user.id, ...);       // same transaction
 *   }
 *
 * Programmatic:
 *
 *   await this.txHost.withTransaction(async () => { ... });
 *
 * Outside a transaction, repositories fall back to the default EntityManager.
 */
export type TypeOrmTransactionHost = TransactionHost<TransactionalAdapterTypeOrm>;

export { Propagation, Transactional, TransactionHost } from '@nestjs-cls/transactional';
export type { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';
