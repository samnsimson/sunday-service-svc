import { HttpException, HttpStatus } from '@nestjs/common';
import { ErrorCode, type ErrorResponse } from '@app/contracts';
import { AppException } from '../app-exception.js';

interface HttpLikeError {
    status?: number;
    statusCode?: number;
    type?: string;
    expose?: boolean;
    message?: string;
}

const INTERNAL_ERROR: ErrorResponse = { statusCode: HttpStatus.INTERNAL_SERVER_ERROR, code: ErrorCode.INTERNAL_ERROR, message: 'Internal server error' };

const withDetails = (details: unknown) => (details === undefined ? {} : { details });

function isHttpLikeError(value: unknown): value is HttpLikeError & Error {
    if (!(value instanceof Error)) return false;
    const status = (value as HttpLikeError).status ?? (value as HttpLikeError).statusCode;
    return typeof status === 'number' && status >= 400 && status < 600 && (value as HttpLikeError).expose === true;
}

function fromAppException(exception: AppException): ErrorResponse {
    return { statusCode: exception.getStatus(), code: exception.code, message: exception.message, ...withDetails(exception.details) };
}

function fromHttpException(exception: HttpException): ErrorResponse {
    const statusCode = exception.getStatus();
    const code = ErrorUtils.errorCodeForStatus(statusCode);
    const body = exception.getResponse();
    if (typeof body === 'string') return { statusCode, code, message: statusCode >= 500 ? INTERNAL_ERROR.message : body };
    return { statusCode, code, ...messageAndDetails(body as Record<string, unknown>, code, exception.message) };
}

function messageAndDetails(body: Record<string, unknown>, code: ErrorCode, fallback: string): { message: string; details?: unknown } {
    const { message, error: _error, statusCode: _status, ...rest } = body;
    if (Array.isArray(message)) return { message: code === ErrorCode.VALIDATION_FAILED ? 'Validation failed' : fallback, details: message };
    const text = typeof message === 'string' ? message : fallback;
    return { message: text, ...withDetails(Object.keys(rest).length ? rest : undefined) };
}

function fromHttpLikeError(exception: HttpLikeError & Error): ErrorResponse {
    const statusCode = exception.status ?? exception.statusCode ?? HttpStatus.BAD_REQUEST;
    const message = exception.type === 'entity.parse.failed' ? 'Malformed JSON body' : exception.message;
    return { statusCode, code: ErrorUtils.errorCodeForStatus(statusCode), message };
}

export class ErrorUtils {
    static errorCodeForStatus(status: number): ErrorCode {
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

    static toErrorResponse(exception: unknown): ErrorResponse {
        if (exception instanceof AppException) return fromAppException(exception);
        if (exception instanceof HttpException) return fromHttpException(exception);
        if (isHttpLikeError(exception)) return fromHttpLikeError(exception);
        return INTERNAL_ERROR;
    }
}
