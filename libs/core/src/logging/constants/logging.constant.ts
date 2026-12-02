export const OBSERVE_REDACTION_KEYS = ['code', 'otp', 'codeHash', 'rawNonce', 'uploadUrl', 'audioUrl', 'transcript', 'audioKey', 'storageKey'];

export const REDACTED = '[REDACTED]';

export const SENSITIVE_KEYS = [
    'authorization',
    'cookie',
    'accessToken',
    'refreshToken',
    'identityToken',
    'idToken',
    'rawNonce',
    'code',
    'otp',
    'codeHash',
    'tokenHash',
    'secret',
    'password',
    'uploadUrl',
    'audioUrl',
    'url',
    'transcript',
    'text',
    'audioKey',
    'storageKey',
    'expoPushToken',
] as const;
