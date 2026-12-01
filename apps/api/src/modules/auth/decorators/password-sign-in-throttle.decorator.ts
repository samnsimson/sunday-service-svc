import { SetMetadata } from '@nestjs/common';
import { PASSWORD_SIGN_IN_THROTTLE } from '../constants/password-sign-in-throttle.constant.js';

export const PasswordSignInThrottle = () => SetMetadata(PASSWORD_SIGN_IN_THROTTLE, true);
