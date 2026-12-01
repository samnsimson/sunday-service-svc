import { OtpStartThrottle } from '../../modules/auth/decorators/otp-start-throttle.decorator.js';
import { PasswordSignInThrottle } from '../../modules/auth/decorators/password-sign-in-throttle.decorator.js';

export const THROTTLES = { otpStart: OtpStartThrottle, passwordSignIn: PasswordSignInThrottle };
