import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { ThrottlerGuard } from '@nestjs/throttler';
import { AllExceptionsFilter, CoreModule, observeOptionsFactory, RequestLoggingInterceptor, ValidationUtils } from '@app/core';
import { DatabaseModule } from '@app/database';
import { QueueModule } from '@app/queue';
import { ThrottlingModule } from './common/throttling/throttling.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { JwtAuthGuard } from './modules/auth/guards/jwt-auth.guard.js';
import { HealthModule } from './modules/health/health.module.js';
import { SermonsModule } from './modules/sermons/sermons.module.js';
import { UploadsModule } from './modules/uploads/uploads.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { VersesModule } from './modules/verses/verses.module.js';
import { ObserveModule } from './observe/observe.module.js';

@Module({
    imports: [
        CoreModule,
        ObserveModule.forRootAsync(observeOptionsFactory('sunday-service-svc')),
        DatabaseModule,
        QueueModule.forRoot('producer'),
        ThrottlingModule,
        HealthModule,
        AuthModule,
        UsersModule,
        SermonsModule,
        VersesModule,
        UploadsModule,
    ],
    providers: [
        { provide: APP_PIPE, useFactory: () => ValidationUtils.createValidationPipe() },
        { provide: APP_FILTER, useClass: AllExceptionsFilter },
        { provide: APP_INTERCEPTOR, useClass: RequestLoggingInterceptor },
        { provide: APP_GUARD, useExisting: JwtAuthGuard },
        { provide: APP_GUARD, useClass: ThrottlerGuard },
    ],
})
export class AppModule {}
