import { AppException } from '@app/core';

export const sermonNotFound = () => AppException.notFound('Sermon not found');
