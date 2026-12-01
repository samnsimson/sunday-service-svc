import { ArgumentsHost, Catch, ExceptionFilter, Logger } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import type { RequestWithId } from '../http/types/request-with-id.type.js';
import { toErrorResponse } from './utils/to-error-response.util.js';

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
        if (body.statusCode >= 500) this.logServerError(request, exception);
        httpAdapter.reply(ctx.getResponse(), { ...body, ...(request.id ? { requestId: request.id } : {}) }, body.statusCode);
    }

    private logServerError(request: RequestWithId, exception: unknown): void {
        const err = exception instanceof Error ? exception : new Error(String(exception));
        this.logger.error(`${request.method} ${request.route?.path ?? '(unmatched route)'} failed: ${err.message}`, err.stack);
    }
}
