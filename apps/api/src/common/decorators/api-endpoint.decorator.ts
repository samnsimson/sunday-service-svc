import { applyDecorators, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiResponse } from '@nestjs/swagger';
import { Public } from '../../modules/auth/decorators/public.decorator.js';
import { THROTTLES } from '../constants/throttles.constant.js';
import type { ApiEndpointOptions } from '../types/api-endpoint-options.type.js';

export function ApiEndpoint(options: ApiEndpointOptions = {}): MethodDecorator {
    const status = options.status ?? HttpStatus.OK;
    const decorators: (MethodDecorator | ClassDecorator)[] = [
        HttpCode(status),
        ApiResponse({ status, type: options.response, isArray: options.isArray, description: options.description }),
        options.public ? Public() : ApiBearerAuth(),
    ];
    if (options.throttle) decorators.push(THROTTLES[options.throttle]());
    if (options.guards?.length) decorators.push(UseGuards(...options.guards));
    if (options.body) decorators.push(ApiBody({ type: options.body }));
    return applyDecorators(...decorators);
}
