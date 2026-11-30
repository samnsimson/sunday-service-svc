import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { ErrorCode, type ErrorResponse } from '@app/contracts';
import { AppException, errorCodeForStatus } from './app-exception.js';
import type { RequestWithId } from '../http/request-id.middleware.js';

/** Errors raised by Express middleware (body-parser) before Nest sees the request. */
interface HttpLikeError {
    status?: number;
    statusCode?: number;
    type?: string;
    expose?: boolean;
    message?: string;
}

function isHttpLikeError(value: unknown): value is HttpLikeError & Error {
    if (!(value instanceof Error)) return false;
    const status = (value as HttpLikeError).status ?? (value as HttpLikeError).statusCode;
    return typeof status === 'number' && status >= 400 && status < 600 && (value as HttpLikeError).expose === true;
}

/**
 * Turns every error into `{ statusCode, code, message, details?, requestId? }`.
 * 5xx messages are generic; the real error is logged (never with request bodies).
 */
export function toErrorResponse(exception: unknown): ErrorResponse {
    if (exception instanceof AppException) {
        return {
            statusCode: exception.getStatus(),
            code: exception.code,
            message: exception.message,
            ...(exception.details === undefined ? {} : { details: exception.details }),
        };
    }

    if (exception instanceof HttpException) {
        const statusCode = exception.getStatus();
        const body = exception.getResponse();
        const code = errorCodeForStatus(statusCode);
        if (typeof body === 'string') {
            return { statusCode, code, message: statusCode >= 500 ? 'Internal server error' : body };
        }
        const { message, error: _error, statusCode: _status, ...rest } = body as Record<string, unknown>;
        let text = typeof message === 'string' ? message : exception.message;
        let details: unknown = Object.keys(rest).length ? rest : undefined;
        if (Array.isArray(message)) {
            text = code === ErrorCode.VALIDATION_FAILED ? 'Validation failed' : exception.message;
            details = message;
        }
        return { statusCode, code, message: text, ...(details === undefined ? {} : { details }) };
    }

    if (isHttpLikeError(exception)) {
        const statusCode = exception.status ?? exception.statusCode ?? HttpStatus.BAD_REQUEST;
        const message = exception.type === 'entity.parse.failed' ? 'Malformed JSON body' : exception.message;
        return { statusCode, code: errorCodeForStatus(statusCode), message };
    }

    return { statusCode: HttpStatus.INTERNAL_SERVER_ERROR, code: ErrorCode.INTERNAL_ERROR, message: 'Internal server error' };
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
    private readonly logger = new Logger('ExceptionFilter');

    constructor(private readonly adapterHost: HttpAdapterHost) {}

    catch(exception: unknown, host: ArgumentsHost): void {
        if (host.getType() !== 'http') throw exception;
        const { httpAdapter } = this.adapterHost;
        const ctx = host.switchToHttp();
        const request = ctx.getRequest<RequestWithId>();
        const body = toErrorResponse(exception);

        if (body.statusCode >= 500) {
            const err = exception instanceof Error ? exception : new Error(String(exception));
            this.logger.error(`${request.method} ${request.route?.path ?? '(unmatched route)'} failed: ${err.message}`, err.stack);
        }

        httpAdapter.reply(ctx.getResponse(), { ...body, ...(request.id ? { requestId: request.id } : {}) }, body.statusCode);
    }
}
