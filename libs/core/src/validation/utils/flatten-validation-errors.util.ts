import type { ValidationError } from 'class-validator';
import type { ValidationIssue } from '../types/validation-issue.type.js';

export function flattenValidationErrors(errors: ValidationError[], parent = ''): ValidationIssue[] {
    return errors.flatMap((error) => {
        const path = parent ? `${parent}.${error.property}` : error.property;
        const own = Object.values(error.constraints ?? {}).map((message) => ({ path, message }));
        return [...own, ...flattenValidationErrors(error.children ?? [], path)];
    });
}
