import { HttpException, HttpStatus } from '@nestjs/common';
import { ErrorCode } from '@app/contracts';

/**
 * The exception services throw. The global filter turns it into
 * `{ statusCode, code, message, details? }`.
 */
export class AppException extends HttpException {
    constructor(
        readonly code: ErrorCode,
        message: string,
        status: HttpStatus,
        readonly details?: unknown,
    ) {
        super({ code, message, details }, status);
    }

    static notFound(message = 'Not found'): AppException {
        return new AppException(ErrorCode.NOT_FOUND, message, HttpStatus.NOT_FOUND);
    }

    static unauthorized(message = 'Unauthorized', code: ErrorCode = ErrorCode.UNAUTHORIZED): AppException {
        return new AppException(code, message, HttpStatus.UNAUTHORIZED);
    }

    static validation(details: unknown, message = 'Validation failed'): AppException {
        return new AppException(ErrorCode.VALIDATION_FAILED, message, HttpStatus.BAD_REQUEST, details);
    }

    static conflict(message: string, code: ErrorCode = ErrorCode.CONFLICT): AppException {
        return new AppException(code, message, HttpStatus.CONFLICT);
    }
}

/** Default error code for a bare HTTP status (when something threw a plain `HttpException`). */
export function errorCodeForStatus(status: number): ErrorCode {
    switch (status) {
        case 400:
        case 422:
            return ErrorCode.VALIDATION_FAILED;
        case 401:
            return ErrorCode.UNAUTHORIZED;
        case 403:
            return ErrorCode.FORBIDDEN;
        case 404:
            return ErrorCode.NOT_FOUND;
        case 409:
            return ErrorCode.CONFLICT;
        case 413:
            return ErrorCode.PAYLOAD_TOO_LARGE;
        case 429:
            return ErrorCode.RATE_LIMITED;
        case 503:
            return ErrorCode.SERVICE_UNAVAILABLE;
        default:
            return status >= 500 ? ErrorCode.INTERNAL_ERROR : ErrorCode.VALIDATION_FAILED;
    }
}
