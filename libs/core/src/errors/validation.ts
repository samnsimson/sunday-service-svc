import { ValidationPipe, type ValidationPipeOptions } from '@nestjs/common';
import { type ClassConstructor, plainToInstance } from 'class-transformer';
import { type ValidationError, validateSync } from 'class-validator';
import { AppException } from './app-exception.js';

export interface ValidationIssue {
    path: string;
    message: string;
}

export function flattenValidationErrors(errors: ValidationError[], parent = ''): ValidationIssue[] {
    return errors.flatMap((error) => {
        const path = parent ? `${parent}.${error.property}` : error.property;
        const own = Object.values(error.constraints ?? {}).map((message) => ({ path, message }));
        return [...own, ...flattenValidationErrors(error.children ?? [], path)];
    });
}

export function validationExceptionFactory(errors: ValidationError[]): AppException {
    return AppException.validation(flattenValidationErrors(errors));
}

export const VALIDATION_OPTIONS = {
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    transformOptions: { enableImplicitConversion: false },
    exceptionFactory: validationExceptionFactory,
} satisfies ValidationPipeOptions;

export const createValidationPipe = () => new ValidationPipe(VALIDATION_OPTIONS);

export function validateOrThrow<T extends object>(dto: ClassConstructor<T>, plain: unknown): T {
    const instance = plainToInstance(dto, plain ?? {});
    const errors = validateSync(instance, { whitelist: true, forbidNonWhitelisted: true });
    if (errors.length) throw validationExceptionFactory(errors);
    return instance;
}
