import { ValidationPipe } from '@nestjs/common';
import { VALIDATION_OPTIONS } from '../constants/validation-options.constant.js';

export const createValidationPipe = () => new ValidationPipe(VALIDATION_OPTIONS);
