import type { ValidationPipeOptions } from '@nestjs/common';
import { validationExceptionFactory } from '../utils/validation-exception-factory.util.js';

export const VALIDATION_OPTIONS = {
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    transformOptions: { enableImplicitConversion: false },
    exceptionFactory: validationExceptionFactory,
} satisfies ValidationPipeOptions;
