import { SetMetadata } from '@nestjs/common';

export const OTP_START_THROTTLE = 'otpStartThrottle';
export const PASSWORD_SIGN_IN_THROTTLE = 'passwordSignInThrottle';

export const OtpStartThrottle = () => SetMetadata(OTP_START_THROTTLE, true);
export const PasswordSignInThrottle = () => SetMetadata(PASSWORD_SIGN_IN_THROTTLE, true);
