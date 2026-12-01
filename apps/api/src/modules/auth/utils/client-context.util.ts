import type { Request } from 'express';
import type { ClientContext } from '../types/client-context.type.js';

export function clientContext(req: Request): ClientContext {
    const userAgent = req.headers['user-agent'];
    return {
        userAgent: typeof userAgent === 'string' ? userAgent.slice(0, 512) : null,
        ip: req.ip ?? null,
    };
}
