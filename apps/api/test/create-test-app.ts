import type { ModuleMetadata, Type } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/bootstrap.js';

/**
 * Boots the real AppModule with the same HTTP setup as main.ts and runs the
 * migrations (tests never synchronize). Extra controllers can be mounted to probe
 * global behaviour such as validation.
 */
export async function createTestApp(extra: { controllers?: Type[]; providers?: ModuleMetadata['providers'] } = {}): Promise<NestExpressApplication> {
    const moduleRef = await Test.createTestingModule({
        imports: [AppModule],
        controllers: extra.controllers ?? [],
        providers: extra.providers ?? [],
    }).compile();

    const app = moduleRef.createNestApplication<NestExpressApplication>({ logger: ['error', 'warn'] });
    configureApp(app);
    await app.get(DataSource).runMigrations();
    await app.init();
    return app;
}
