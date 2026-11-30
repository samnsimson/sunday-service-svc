import { SetMetadata } from '@nestjs/common';

export const OTP_START_THROTTLE = 'otpStartThrottle';

export const OtpStartThrottle = () => SetMetadata(OTP_START_THROTTLE, true);
