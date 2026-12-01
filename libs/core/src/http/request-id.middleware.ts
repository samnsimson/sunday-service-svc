import { randomUUID } from 'node:crypto';
import type { NextFunction, Response } from 'express';
import { REQUEST_ID_HEADER } from './constants/request-id-header.constant.js';
import type { RequestWithId } from './types/request-with-id.type.js';

const SAFE_ID = /^[A-Za-z0-9._:-]{8,128}$/;

export function requestIdMiddleware(req: RequestWithId, res: Response, next: NextFunction): void {
    const incoming = req.headers[REQUEST_ID_HEADER];
    const id = typeof incoming === 'string' && SAFE_ID.test(incoming) ? incoming : randomUUID();
    req.id = id;
    req.headers[REQUEST_ID_HEADER] = id;
    res.setHeader(REQUEST_ID_HEADER, id);
    next();
}
