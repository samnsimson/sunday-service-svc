import type { ErrorCode } from '../enums/error-code.enum.js';

export interface ErrorResponse {
    statusCode: number;
    code: ErrorCode;
    message: string;
    details?: unknown;
    requestId?: string;
}
