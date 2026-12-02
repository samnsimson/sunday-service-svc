import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppLogger } from '@app/logger';
import { ObserveInstrument } from './observe/observe.module.js';
import { WorkerModule } from './worker.module.js';

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(WorkerModule, { instrument: ObserveInstrument, logger: AppLogger.getLogger() });
    app.enableShutdownHooks();
    await app.init();
    Logger.log('Worker started', 'Bootstrap');
}
await bootstrap();
