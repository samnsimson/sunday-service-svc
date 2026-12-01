import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ObserveInstrument } from './observe/observe.module.js';
import { WorkerModule } from './worker.module.js';

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(WorkerModule, { instrument: ObserveInstrument, bufferLogs: true });
    app.enableShutdownHooks();
    await app.init();
    app.flushLogs();
    Logger.log('Worker started', 'Bootstrap');
}
await bootstrap();
