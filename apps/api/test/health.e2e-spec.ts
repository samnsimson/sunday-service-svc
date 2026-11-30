import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { z } from 'zod';
import { UuidSchema } from '@app/contracts';
import { AppException } from '@app/core';
import { createTestApp } from './create-test-app.js';

const ProbeBodySchema = z.object({ email: z.email(), count: z.number().int().min(1) });

/** Test-only routes that exercise the global validation pipe and exception filter. */
@Controller('probe')
class ProbeController {
    @Post()
    echo(@Body({ schema: ProbeBodySchema }) body: z.infer<typeof ProbeBodySchema>) {
        return body;
    }

    @Get(':id')
    find(@Param('id', { schema: UuidSchema }) id: string) {
        throw AppException.notFound(`No probe ${id.slice(0, 4)}`);
    }

    @Get()
    boom() {
        throw new Error('secret internal detail');
    }
}

describe('B0 foundations (e2e)', () => {
    let app: NestExpressApplication;
    let http: ReturnType<NestExpressApplication['getHttpServer']>;

    beforeAll(async () => {
        app = await createTestApp({ controllers: [ProbeController] });
        http = app.getHttpServer();
    });

    afterAll(async () => {
        await app?.close();
    });

    describe('GET /health', () => {
        it('reports database and redis up, unversioned', async () => {
            const res = await request(http).get('/health').expect(200);
            expect(res.body.status).toBe('ok');
            expect(res.body.details).toMatchObject({ database: { status: 'up' }, redis: { status: 'up' } });
        });

        it('is not served under /v1', async () => {
            await request(http).get('/v1/health').expect(404);
        });
    });

    describe('request ids', () => {
        it('generates one and echoes it in the header', async () => {
            const res = await request(http).get('/health');
            expect(res.headers['x-request-id']).toMatch(/^[0-9a-f-]{36}$/);
        });

        it("keeps a caller's safe id and puts it in error bodies", async () => {
            const res = await request(http).get('/v1/nowhere').set('x-request-id', 'mobile-req-12345').expect(404);
            expect(res.headers['x-request-id']).toBe('mobile-req-12345');
            expect(res.body.requestId).toBe('mobile-req-12345');
        });
    });

    describe('error shape', () => {
        it('unknown route → 404 NOT_FOUND', async () => {
            const res = await request(http).get('/v1/nowhere').expect(404);
            expect(res.body).toMatchObject({ statusCode: 404, code: 'NOT_FOUND' });
            expect(typeof res.body.message).toBe('string');
        });

        it('Zod body validation → 400 VALIDATION_FAILED with issue paths', async () => {
            const res = await request(http).post('/v1/probe').send({ email: 'nope', count: 0 }).expect(400);
            expect(res.body.code).toBe('VALIDATION_FAILED');
            expect(res.body.details.map((d: { path: string }) => d.path).sort()).toEqual(['count', 'email']);
        });

        it('valid body passes through the pipe', async () => {
            await request(http).post('/v1/probe').send({ email: 'a@b.co', count: 2 }).expect(201, { email: 'a@b.co', count: 2 });
        });

        it('non-UUID path id → 400 before reaching the handler', async () => {
            const res = await request(http).get('/v1/probe/not-a-uuid').expect(400);
            expect(res.body.code).toBe('VALIDATION_FAILED');
        });

        it('AppException keeps its code', async () => {
            const res = await request(http).get('/v1/probe/6f1c9a52-6a8b-4c39-9c3f-1f2a3b4c5d6e').expect(404);
            expect(res.body).toMatchObject({ code: 'NOT_FOUND', message: 'No probe 6f1c' });
        });

        it('unexpected errors → 500 with a generic message', async () => {
            const res = await request(http).get('/v1/probe').expect(500);
            expect(res.body).toMatchObject({ statusCode: 500, code: 'INTERNAL_ERROR', message: 'Internal server error' });
            expect(JSON.stringify(res.body)).not.toContain('secret');
        });

        it('malformed JSON → 400', async () => {
            const res = await request(http).post('/v1/probe').set('content-type', 'application/json').send('{bad').expect(400);
            expect(res.body.code).toBe('VALIDATION_FAILED');
        });

        it('bodies over 1 MB → 413 PAYLOAD_TOO_LARGE', async () => {
            const res = await request(http)
                .post('/v1/probe')
                .send({ email: 'a@b.co', count: 1, pad: 'x'.repeat(1_100_000) })
                .expect(413);
            expect(res.body.code).toBe('PAYLOAD_TOO_LARGE');
        });
    });

    describe('security headers', () => {
        it('sets helmet headers and hides x-powered-by', async () => {
            const res = await request(http).get('/health');
            expect(res.headers['x-content-type-options']).toBe('nosniff');
            expect(res.headers['x-powered-by']).toBeUndefined();
        });

        it('sends no CORS headers when no share origin is configured', async () => {
            const res = await request(http).get('/health').set('origin', 'https://evil.example');
            expect(res.headers['access-control-allow-origin']).toBeUndefined();
        });
    });

    describe('Swagger', () => {
        it('serves the UI at /docs and the OpenAPI document', async () => {
            await request(http).get('/docs').expect(200);
            const res = await request(http).get('/docs/openapi.json').expect(200);
            expect(res.body.paths).toHaveProperty('/health');
        });
    });

    describe('database', () => {
        it('ran the users migration with the expected snake_case columns', async () => {
            const rows: { column_name: string }[] = await app
                .get(DataSource)
                .query(`SELECT column_name FROM information_schema.columns WHERE table_name = 'users' ORDER BY ordinal_position`);
            expect(rows.map((r) => r.column_name)).toEqual([
                'id',
                'email',
                'email_verified_at',
                'display_name',
                'church',
                'default_preacher',
                'translation',
                'delete_audio_after_ready',
                'created_at',
                'updated_at',
                'deleted_at',
            ]);
        });

        it('enforces case-insensitive unique emails and the translation check', async () => {
            const db = app.get(DataSource);
            await db.query(`DELETE FROM users WHERE email ILIKE 'e2e-%'`);
            await db.query(`INSERT INTO users (email) VALUES ('e2e-Case@Example.com')`);
            await expect(db.query(`INSERT INTO users (email) VALUES ('E2E-case@example.COM')`)).rejects.toThrow(/unique/i);
            await expect(db.query(`INSERT INTO users (email, translation) VALUES ('e2e-x@example.com', 'NIV')`)).rejects.toThrow(/check/i);
            await db.query(`DELETE FROM users WHERE email ILIKE 'e2e-%'`);
        });
    });
});
