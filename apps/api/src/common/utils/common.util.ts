import { AppException } from '@app/core';

export class CommonUtils {
    static invalidField(path: string, message: string): AppException {
        return AppException.validation([{ path, message }]);
    }
}
