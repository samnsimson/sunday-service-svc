import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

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
