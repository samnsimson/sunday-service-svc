import type { StandardSchemaV1 } from '@standard-schema/spec';
import { AppException } from './app-exception.js';

export interface ValidationIssue {
    path: string;
    message: string;
}

function pathToString(path: StandardSchemaV1.Issue['path']): string {
    if (!path?.length) return '';
    return path.map((segment) => String(typeof segment === 'object' ? segment.key : segment)).join('.');
}

/** `exceptionFactory` for `StandardSchemaValidationPipe`: Zod issues → 400 `VALIDATION_FAILED`. */
export function validationExceptionFactory(issues: readonly StandardSchemaV1.Issue[]): AppException {
    const details: ValidationIssue[] = issues.map((issue) => ({ path: pathToString(issue.path), message: issue.message }));
    return AppException.validation(details);
}
