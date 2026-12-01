import type { TransactionHost } from '@nestjs-cls/transactional';
import type { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';

export type TypeOrmTransactionHost = TransactionHost<TransactionalAdapterTypeOrm>;
