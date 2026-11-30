import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ErrorCode, type ErrorResponse } from '@app/contracts';

export class ErrorResponseDto implements ErrorResponse {
    @ApiProperty({ example: 400 })
    statusCode: number;

    @ApiProperty({ enum: Object.values(ErrorCode), enumName: 'ErrorCode', example: ErrorCode.VALIDATION_FAILED })
    code: ErrorCode;

    @ApiProperty({ example: 'Validation failed' })
    message: string;

    @ApiPropertyOptional({ description: 'Extra context, e.g. `[{ path, message }]` for validation errors' })
    details?: unknown;

    @ApiPropertyOptional({ description: 'Echo of the `x-request-id` response header' })
    requestId?: string;
}
