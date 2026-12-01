import { AppException } from '@app/core';

export const invalidField = (path: string, message: string) => AppException.validation([{ path, message }]);
