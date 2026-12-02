import { SetMetadata } from '@nestjs/common';
import { PASSWORD_SIGN_IN_THROTTLE } from '../constants/auth.constant.js';

export const PasswordSignInThrottle = () => SetMetadata(PASSWORD_SIGN_IN_THROTTLE, true);
