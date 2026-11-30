import type { Response } from 'express';
import { REQUEST_ID_HEADER, type RequestWithId, requestIdMiddleware } from './request-id.middleware.js';

function run(header?: string) {
    const req = { headers: header === undefined ? {} : { [REQUEST_ID_HEADER]: header } } as unknown as RequestWithId;
    const setHeader = vi.fn();
    const res = { setHeader } as unknown as Response;
    const next = vi.fn();
    requestIdMiddleware(req, res, next);
    return { req, res: { setHeader }, next };
}

describe('requestIdMiddleware', () => {
    it('generates a UUID when the caller sends none', () => {
        const { req, res, next } = run();
        expect(req.id).toMatch(/^[0-9a-f-]{36}$/);
        expect(res.setHeader).toHaveBeenCalledWith(REQUEST_ID_HEADER, req.id);
        expect(next).toHaveBeenCalledOnce();
    });

    it('keeps a safe caller id', () => {
        const { req } = run('client-req-0001');
        expect(req.id).toBe('client-req-0001');
        expect(req.headers[REQUEST_ID_HEADER]).toBe('client-req-0001');
    });

    it('replaces an unsafe or oversized caller id', () => {
        expect(run('<script>alert(1)</script>').req.id).not.toContain('<');
        expect(run('x'.repeat(500)).req.id).toHaveLength(36);
    });
});
