import { type CallHandler, type ExecutionContext, Injectable, Logger, type NestInterceptor } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { TracerService } from '@nestjs/observe';
import type { Response } from 'express';
import type { Observable } from 'rxjs';
import { SkipRequestLogging } from '../decorators/skip-request-logging.decorator.js';
import { CoreUtils } from '../../utils/core.util.js';
import type { RequestWithId } from '../types/request-with-id.type.js';

@Injectable()
export class RequestLoggingInterceptor implements NestInterceptor {
    private readonly logger = new Logger('HTTP');

    constructor(
        private readonly reflector: Reflector,
        private readonly tracer: TracerService,
    ) {}

    intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
        if (context.getType() !== 'http' || this.skipped(context)) return next.handle();
        const http = context.switchToHttp();
        const req = http.getRequest<RequestWithId>();
        const res = http.getResponse<Response>();
        const startedAt = performance.now();
        const request = this.requestFields(req);
        const summary = `${req.method} ${request['url.path']}`;

        res.once('close', () => {
            const finished = res.writableFinished;
            const status = res.statusCode;
            const event = {
                message: finished ? `${summary} ${status}` : `${summary} aborted by client`,
                event: finished ? 'http.request.completed' : 'http.request.aborted',
                ...request,
                'http.response.status_code': finished ? status : undefined,
                duration_ms: CoreUtils.toMs(performance.now() - startedAt),
            };
            if (!finished || (status >= 400 && status < 500)) this.logger.warn(event);
            else if (status >= 500) this.logger.error(event);
            else this.logger.log(event);
        });
        return next.handle();
    }

    private skipped(context: ExecutionContext): boolean {
        return this.reflector.getAllAndOverride(SkipRequestLogging, [context.getHandler(), context.getClass()]) ?? false;
    }

    private requestFields(req: RequestWithId): Record<string, string | undefined> {
        return {
            'http.request.method': req.method,
            'url.path': req.originalUrl.split('?')[0],
            'http.route': (req.route as { path?: string } | undefined)?.path,
            'request.id': req.id,
            'user.id': (req as RequestWithId & { user?: { id?: string } }).user?.id,
            'trace.trace_id': this.tracer.currentTraceId() ?? undefined,
            'client.address': req.ip,
            'user_agent.original': req.get('user-agent'),
        };
    }
}
