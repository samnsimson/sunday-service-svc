import { ErrorCode } from '@app/contracts';

export function errorCodeForStatus(status: number): ErrorCode {
    switch (status) {
        case 400:
        case 422:
            return ErrorCode.VALIDATION_FAILED;
        case 401:
            return ErrorCode.UNAUTHORIZED;
        case 403:
            return ErrorCode.FORBIDDEN;
        case 404:
            return ErrorCode.NOT_FOUND;
        case 409:
            return ErrorCode.CONFLICT;
        case 413:
            return ErrorCode.PAYLOAD_TOO_LARGE;
        case 429:
            return ErrorCode.RATE_LIMITED;
        case 503:
            return ErrorCode.SERVICE_UNAVAILABLE;
        default:
            return status >= 500 ? ErrorCode.INTERNAL_ERROR : ErrorCode.VALIDATION_FAILED;
    }
}
