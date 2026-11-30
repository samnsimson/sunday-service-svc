import { Controller, Get, Injectable } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { ClsService } from 'nestjs-cls';
import request from 'supertest';
import { DataSource, IsNull } from 'typeorm';
import { BaseRepository, Transactional, TransactionHost, UserEntity, type TransactionalAdapterTypeOrm } from '@app/database';
import { createTestApp } from './create-test-app.js';

const PREFIX = 'e2e-tx-';

/** Test-only repository: no EntityManager parameters anywhere. */
@Injectable()
class ProbeUsersRepository extends BaseRepository<UserEntity> {
    constructor(txHost: TransactionHost<TransactionalAdapterTypeOrm>) {
        super(txHost, UserEntity);
    }

    async create(email: string): Promise<UserEntity> {
        return this.repo.save(this.repo.create({ email }));
    }

    async rename(id: string, displayName: string): Promise<void> {
        await this.repo.update({ id }, { displayName });
    }

    findByEmail(email: string): Promise<UserEntity | null> {
        return this.repo.findOneBy({ email, deletedAt: IsNull() });
    }
}

@Injectable()
class ProbeService {
    constructor(
        private readonly users: ProbeUsersRepository,
        private readonly txHost: TransactionHost<TransactionalAdapterTypeOrm>,
    ) {}

    @Transactional()
    async createAndRename(email: string, name: string, fail = false): Promise<void> {
        const user = await this.users.create(email);
        await this.users.rename(user.id, name);
        if (fail) throw new Error('boom');
    }

    @Transactional()
    async outerCallsInner(email: string): Promise<void> {
        await this.createAndRename(email, 'inner'); // joins this transaction (Propagation.Required)
        throw new Error('outer fails after inner succeeded');
    }

    seenInsideTransaction(email: string): Promise<{ inside: boolean; visibleInside: boolean }> {
        return this.txHost.withTransaction(async () => {
            await this.users.create(email);
            return { inside: this.txHost.isTransactionActive(), visibleInside: (await this.users.findByEmail(email)) !== null };
        });
    }

    async programmaticRollback(email: string): Promise<void> {
        await this.txHost.withTransaction(async () => {
            await this.users.create(email);
            throw new Error('rollback');
        });
    }
}

@Controller('cls-probe')
class ClsProbeController {
    constructor(private readonly cls: ClsService) {}

    @Get()
    id() {
        return { clsId: this.cls.getId() };
    }
}

describe('CLS transactions (e2e)', () => {
    let app: NestExpressApplication;
    let service: ProbeService;
    let users: ProbeUsersRepository;

    beforeAll(async () => {
        app = await createTestApp({ controllers: [ClsProbeController], providers: [ProbeUsersRepository, ProbeService] });
        service = app.get(ProbeService);
        users = app.get(ProbeUsersRepository);
    });

    beforeEach(async () => {
        await app.get(DataSource).query(`DELETE FROM users WHERE email LIKE '${PREFIX}%'`);
    });

    afterAll(async () => {
        await app?.get(DataSource).query(`DELETE FROM users WHERE email LIKE '${PREFIX}%'`);
        await app?.close();
    });

    it('repositories work outside a transaction (default EntityManager)', async () => {
        await users.create(`${PREFIX}plain@example.com`);
        expect(await users.findByEmail(`${PREFIX}plain@example.com`)).not.toBeNull();
    });

    it('@Transactional() commits every repository call together', async () => {
        await service.createAndRename(`${PREFIX}ok@example.com`, 'Grace');
        expect((await users.findByEmail(`${PREFIX}ok@example.com`))?.displayName).toBe('Grace');
    });

    it('@Transactional() rolls back every repository call when it throws', async () => {
        await expect(service.createAndRename(`${PREFIX}fail@example.com`, 'Grace', true)).rejects.toThrow('boom');
        expect(await users.findByEmail(`${PREFIX}fail@example.com`)).toBeNull();
    });

    it('a nested @Transactional() joins the outer one and rolls back with it', async () => {
        await expect(service.outerCallsInner(`${PREFIX}nested@example.com`)).rejects.toThrow('outer fails');
        expect(await users.findByEmail(`${PREFIX}nested@example.com`)).toBeNull();
    });

    it('withTransaction() sees its own writes and rolls back on error', async () => {
        await expect(service.seenInsideTransaction(`${PREFIX}seen@example.com`)).resolves.toEqual({ inside: true, visibleInside: true });
        await expect(service.programmaticRollback(`${PREFIX}rb@example.com`)).rejects.toThrow('rollback');
        expect(await users.findByEmail(`${PREFIX}rb@example.com`)).toBeNull();
    });

    it('each HTTP request gets a CLS context whose id is the request id', async () => {
        const res = await request(app.getHttpServer()).get('/v1/cls-probe').set('x-request-id', 'mobile-req-cls-001').expect(200);
        expect(res.body.clsId).toBe('mobile-req-cls-001');
    });
});
