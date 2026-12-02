import { Reflector } from '@nestjs/core';

export const SkipRequestLogging = Reflector.createDecorator<boolean>({ transform: () => true });
