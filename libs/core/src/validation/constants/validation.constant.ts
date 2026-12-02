import type { ValidationPipeOptions } from '@nestjs/common';
import { ValidationUtils } from '../utils/validation.util.js';

export const VALIDATION_OPTIONS = {
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    transformOptions: { enableImplicitConversion: false },
    exceptionFactory: (errors) => ValidationUtils.validationExceptionFactory(errors),
} satisfies ValidationPipeOptions;
