import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppConfigService } from '@app/core';
import { AppModule } from './app.module.js';
import { configureApp } from './bootstrap/configure-app.util.js';
import { ObserveInstrument } from './observe/observe.module.js';

async function bootstrap() {
    const app = await NestFactory.create<NestExpressApplication>(AppModule, { instrument: ObserveInstrument, bufferLogs: true });
    configureApp(app);

    const config = app.get(AppConfigService);
    const port = config.get('httpConfig.port');
    await app.listen(port);
    Logger.log(`API listening on :${port}`, 'Bootstrap');
}
await bootstrap();
