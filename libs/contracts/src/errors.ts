import { z } from 'zod';

/** Machine-readable error codes returned in every error response (`code`). */
export const ErrorCode = {
    VALIDATION_FAILED: 'VALIDATION_FAILED',
    UNAUTHORIZED: 'UNAUTHORIZED',
    FORBIDDEN: 'FORBIDDEN',
    NOT_FOUND: 'NOT_FOUND',
    CONFLICT: 'CONFLICT',
    RATE_LIMITED: 'RATE_LIMITED',
    PAYLOAD_TOO_LARGE: 'PAYLOAD_TOO_LARGE',
    REFRESH_TOKEN_REUSED: 'REFRESH_TOKEN_REUSED',
    REFRESH_TOKEN_INVALID: 'REFRESH_TOKEN_INVALID',
    OTP_INVALID: 'OTP_INVALID',
    OTP_EXPIRED: 'OTP_EXPIRED',
    OTP_LOCKED: 'OTP_LOCKED',
    UPLOAD_INCOMPLETE: 'UPLOAD_INCOMPLETE',
    UPLOAD_ABANDONED: 'UPLOAD_ABANDONED',
    SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
    INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const;
export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];

export const ErrorCodeSchema = z.enum(Object.values(ErrorCode) as [ErrorCode, ...ErrorCode[]]);

/** The one error shape every endpoint returns. */
export const ErrorResponseSchema = z
    .object({
        statusCode: z.number().int(),
        code: ErrorCodeSchema,
        message: z.string(),
        details: z.unknown().optional(),
        requestId: z.string().optional(),
    })
    .meta({ id: 'ErrorResponse' });
export type ErrorResponse = z.infer<typeof ErrorResponseSchema>;
