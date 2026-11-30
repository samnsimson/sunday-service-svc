import { BadRequestException, HttpException, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { ErrorCode } from '@app/contracts';
import { AppException } from './app-exception.js';
import { toErrorResponse } from './all-exceptions.filter.js';
import { validationExceptionFactory } from './validation.js';

describe('toErrorResponse', () => {
    it('passes an AppException through with its code and details', () => {
        const body = toErrorResponse(new AppException(ErrorCode.OTP_LOCKED, 'Too many attempts', 429, { retryAfter: 60 }));
        expect(body).toEqual({ statusCode: 429, code: 'OTP_LOCKED', message: 'Too many attempts', details: { retryAfter: 60 } });
    });

    it('maps a plain Nest HttpException by status', () => {
        expect(toErrorResponse(new NotFoundException('Sermon not found'))).toEqual({ statusCode: 404, code: 'NOT_FOUND', message: 'Sermon not found' });
        expect(toErrorResponse(new HttpException('slow down', 429))).toEqual({ statusCode: 429, code: 'RATE_LIMITED', message: 'slow down' });
    });

    it('turns an array message into VALIDATION_FAILED details', () => {
        const body = toErrorResponse(new BadRequestException(['email must be an email']));
        expect(body).toEqual({ statusCode: 400, code: 'VALIDATION_FAILED', message: 'Validation failed', details: ['email must be an email'] });
    });

    it('keeps extra fields of a custom response object as details (e.g. terminus)', () => {
        const body = toErrorResponse(new ServiceUnavailableException({ status: 'error', details: { redis: { status: 'down' } } }));
        expect(body.statusCode).toBe(503);
        expect(body.code).toBe('SERVICE_UNAVAILABLE');
        expect(body.details).toEqual({ status: 'error', details: { redis: { status: 'down' } } });
    });

    it('maps body-parser errors (exposed http errors)', () => {
        const err = Object.assign(new Error('request entity too large'), { status: 413, expose: true, type: 'entity.too.large' });
        expect(toErrorResponse(err)).toEqual({ statusCode: 413, code: 'PAYLOAD_TOO_LARGE', message: 'request entity too large' });
    });

    it('hides the message of unknown errors', () => {
        const body = toErrorResponse(new Error('connection to db at 10.0.0.3 failed: password=hunter2'));
        expect(body).toEqual({ statusCode: 500, code: 'INTERNAL_ERROR', message: 'Internal server error' });
    });

    it('does not trust non-exposed errors that carry a status', () => {
        const err = Object.assign(new Error('internal detail'), { status: 400 });
        expect(toErrorResponse(err).statusCode).toBe(500);
    });
});

describe('validationExceptionFactory', () => {
    it('builds a 400 VALIDATION_FAILED with dotted paths', () => {
        const exception = validationExceptionFactory([
            { message: 'Invalid email', path: ['email'] },
            { message: 'Too small', path: [{ key: 'marks' }, 0, 'atMs'] },
            { message: 'Bad body' },
        ]);
        expect(toErrorResponse(exception)).toEqual({
            statusCode: 400,
            code: 'VALIDATION_FAILED',
            message: 'Validation failed',
            details: [
                { path: 'email', message: 'Invalid email' },
                { path: 'marks.0.atMs', message: 'Too small' },
                { path: '', message: 'Bad body' },
            ],
        });
    });
});
