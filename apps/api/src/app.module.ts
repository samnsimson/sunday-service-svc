import { Module } from '@nestjs/common';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { StandardSchemaValidationPipe } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AllExceptionsFilter, CoreModule, observeOptionsFactory, validationExceptionFactory } from '@app/core';
import { DatabaseModule } from '@app/database';
import { HealthModule } from './modules/health/health.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
    imports: [CoreModule, ObserveModule.forRootAsync(observeOptionsFactory('sunday-service-svc')), DatabaseModule, HealthModule],
    providers: [
        { provide: APP_PIPE, useValue: new StandardSchemaValidationPipe({ exceptionFactory: validationExceptionFactory }) },
        { provide: APP_FILTER, useClass: AllExceptionsFilter },
    ],
})
export class AppModule {}
