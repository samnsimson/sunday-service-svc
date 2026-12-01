import { AppException } from '@app/core';

export const pointNotFound = () => AppException.notFound('Point not found');
