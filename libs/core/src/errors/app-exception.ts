import { HttpException, HttpStatus } from '@nestjs/common';
import { ErrorCode } from '@app/contracts';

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
