import { VersioningType } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { type AppConfig, requestIdMiddleware } from '@app/core';

export const JSON_BODY_LIMIT = '1mb';

export function configureApp(app: NestExpressApplication): void {
    const config = app.get<ConfigService<AppConfig, true>>(ConfigService);
    const origins = config.get('httpConfig.corsOrigins', { infer: true });

    app.use(helmet());
    app.use(requestIdMiddleware);
    app.useBodyParser('json', { limit: JSON_BODY_LIMIT });
    app.useBodyParser('urlencoded', { limit: JSON_BODY_LIMIT, extended: false });
    app.set('trust proxy', 1);
    app.disable('x-powered-by');

    app.enableCors({ origin: origins.length ? origins : false });
    app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
    app.enableShutdownHooks();

    if (!config.get('appConfig.isProduction', { infer: true })) setupSwagger(app);
}

export function setupSwagger(app: NestExpressApplication): void {
    const document = SwaggerModule.createDocument(
        app,
        new DocumentBuilder().setTitle('Selah API').setDescription('Backend for the Selah sermon notes app.').setVersion('1').addBearerAuth().build(),
        {
            operationIdFactory: (controllerKey: string, methodKey: string) => `${controllerKey.replace(/Controller$/, '')}_${methodKey}`,
        },
    );
    SwaggerModule.setup('docs', app, document, { jsonDocumentUrl: 'docs/openapi.json' });
}
