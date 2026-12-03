import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppConfigService } from '@app/core';
import { AppLogger } from '@app/logger';
import { AppModule } from './app.module.js';
import { BootstrapUtils } from './bootstrap/utils/bootstrap.util.js';
import { ObserveInstrument } from './observe/observe.module.js';

async function bootstrap() {
    const app = await NestFactory.create<NestExpressApplication>(AppModule, { instrument: ObserveInstrument, logger: AppLogger.getLogger() });
    BootstrapUtils.configureApp(app);

    const config = app.get(AppConfigService);
    const port = config.get('httpConfig.port');
    await app.listen(port, '0.0.0.0');
    Logger.log(`API listening on :${port}`, 'Bootstrap');
}
await bootstrap();
