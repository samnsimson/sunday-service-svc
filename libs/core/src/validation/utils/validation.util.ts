import { ValidationPipe } from '@nestjs/common';
import { type ClassConstructor, plainToInstance } from 'class-transformer';
import { type ValidationError, validateSync } from 'class-validator';
import { AppException } from '../../errors/app-exception.js';
import { VALIDATION_OPTIONS } from '../constants/validation.constant.js';
import type { ValidationIssue } from '../types/validation-issue.type.js';

export class ValidationUtils {
    static createValidationPipe(): ValidationPipe {
        return new ValidationPipe(VALIDATION_OPTIONS);
    }

    static flattenValidationErrors(errors: ValidationError[], parent = ''): ValidationIssue[] {
        return errors.flatMap((error) => {
            const path = parent ? `${parent}.${error.property}` : error.property;
            const own = Object.values(error.constraints ?? {}).map((message) => ({ path, message }));
            return [...own, ...ValidationUtils.flattenValidationErrors(error.children ?? [], path)];
        });
    }

    static validateOrThrow<T extends object>(dto: ClassConstructor<T>, plain: unknown): T {
        const instance = plainToInstance(dto, plain ?? {});
        const errors = validateSync(instance, { whitelist: true, forbidNonWhitelisted: true });
        if (errors.length) throw ValidationUtils.validationExceptionFactory(errors);
        return instance;
    }

    static validationExceptionFactory(errors: ValidationError[]): AppException {
        return AppException.validation(ValidationUtils.flattenValidationErrors(errors));
    }
}
