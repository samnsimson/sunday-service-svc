import type { ValidationError } from 'class-validator';
import { AppException } from '../../errors/app-exception.js';
import { flattenValidationErrors } from './flatten-validation-errors.util.js';

export function validationExceptionFactory(errors: ValidationError[]): AppException {
    return AppException.validation(flattenValidationErrors(errors));
}
