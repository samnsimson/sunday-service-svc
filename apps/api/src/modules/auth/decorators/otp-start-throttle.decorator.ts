import { SetMetadata } from '@nestjs/common';
import { OTP_START_THROTTLE } from '../constants/otp-start-throttle.constant.js';

export const OtpStartThrottle = () => SetMetadata(OTP_START_THROTTLE, true);
