import { type CallHandler, type ExecutionContext, Injectable, Logger, type NestInterceptor } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Response } from 'express';
import type { Observable } from 'rxjs';
import { SkipRequestLogging } from '../decorators/skip-request-logging.decorator.js';
import type { RequestWithId } from '../types/request-with-id.type.js';

@Injectable()
export class RequestLoggingInterceptor implements NestInterceptor {
    private readonly logger = new Logger('HTTP');

    constructor(private readonly reflector: Reflector) {}

    intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
        if (context.getType() !== 'http' || this.skipped(context)) return next.handle();
        const http = context.switchToHttp();
        const req = http.getRequest<RequestWithId>();
        const res = http.getResponse<Response>();
        const startedAt = performance.now();
        const line = `${req.method} ${req.originalUrl.split('?')[0]}`;
        const tags = this.tags(req);

        this.logger.log(`--> ${line}${tags}`);
        res.once('close', () => {
            const ms = Math.round(performance.now() - startedAt);
            if (!res.writableFinished) return this.logger.warn(`<-- ${line} aborted by client ${ms}ms${tags}`);
            const message = `<-- ${line} ${res.statusCode} ${ms}ms${tags}`;
            if (res.statusCode >= 500) this.logger.error(message);
            else if (res.statusCode >= 400) this.logger.warn(message);
            else this.logger.log(message);
        });
        return next.handle();
    }

    private skipped(context: ExecutionContext): boolean {
        return this.reflector.getAllAndOverride(SkipRequestLogging, [context.getHandler(), context.getClass()]) ?? false;
    }

    private tags(req: RequestWithId): string {
        const userId = (req as RequestWithId & { user?: { id?: string } }).user?.id;
        return `${req.id ? ` req=${req.id}` : ''}${userId ? ` user=${userId}` : ''}`;
    }
}
