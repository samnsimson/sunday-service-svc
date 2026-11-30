import { TransactionHost } from '@nestjs-cls/transactional';
import type { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';

export type TypeOrmTransactionHost = TransactionHost<TransactionalAdapterTypeOrm>;

export { Propagation, Transactional, TransactionHost } from '@nestjs-cls/transactional';
export type { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';
