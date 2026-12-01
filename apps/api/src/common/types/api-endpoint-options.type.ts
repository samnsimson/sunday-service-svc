import type { CanActivate, HttpStatus, Type } from '@nestjs/common';
import { THROTTLES } from '../constants/throttles.constant.js';

export interface ApiEndpointOptions {
    status?: HttpStatus;
    public?: boolean;
    guards?: Type<CanActivate>[];
    throttle?: keyof typeof THROTTLES;
    body?: Type;
    response?: Type;
    isArray?: boolean;
    description?: string;
}
