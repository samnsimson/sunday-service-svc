import { VersioningType } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppConfigService, requestIdMiddleware } from '@app/core';

export const JSON_BODY_LIMIT = '1mb';

export function configureApp(app: NestExpressApplication): void {
    const config = app.get(AppConfigService);
    configureMiddleware(app);
    configureHttp(app, config.get('httpConfig.corsOrigins'));
    if (!config.get('appConfig.isProduction')) setupSwagger(app);
}

function configureMiddleware(app: NestExpressApplication): void {
    app.use(helmet());
    app.use(requestIdMiddleware);
    app.useBodyParser('json', { limit: JSON_BODY_LIMIT });
    app.useBodyParser('urlencoded', { limit: JSON_BODY_LIMIT, extended: false });
    app.set('trust proxy', 1);
    app.disable('x-powered-by');
}

function configureHttp(app: NestExpressApplication, corsOrigins: string[]): void {
    app.enableCors({ origin: corsOrigins.length ? corsOrigins : false });
    app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
    app.enableShutdownHooks();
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
