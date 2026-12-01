export const OtpPurpose = {
    SIGN_IN: 'sign_in',
    VERIFY_EMAIL: 'verify_email',
    RESET_PASSWORD: 'reset_password',
} as const;
export type OtpPurpose = (typeof OtpPurpose)[keyof typeof OtpPurpose];
