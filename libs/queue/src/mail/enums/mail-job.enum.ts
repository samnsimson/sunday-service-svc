export const MailJob = {
    SIGN_IN_CODE: 'sign-in-code',
    VERIFY_EMAIL_CODE: 'verify-email-code',
    PASSWORD_RESET_CODE: 'password-reset-code',
    WELCOME: 'welcome',
} as const;
export type MailJob = (typeof MailJob)[keyof typeof MailJob];
