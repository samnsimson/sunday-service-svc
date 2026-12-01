import { type ClassConstructor, plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { validationExceptionFactory } from './validation-exception-factory.util.js';

export function validateOrThrow<T extends object>(dto: ClassConstructor<T>, plain: unknown): T {
    const instance = plainToInstance(dto, plain ?? {});
    const errors = validateSync(instance, { whitelist: true, forbidNonWhitelisted: true });
    if (errors.length) throw validationExceptionFactory(errors);
    return instance;
}
