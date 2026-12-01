import { createRemoteJWKSet, type JWTVerifyGetKey } from 'jose';
import { APPLE_JWKS } from '../constants/apple-jwks.constant.js';
import { GOOGLE_JWKS } from '../constants/google-jwks.constant.js';

export const JWKS_PROVIDERS = [
    { provide: APPLE_JWKS, useFactory: (): JWTVerifyGetKey => createRemoteJWKSet(new URL('https://appleid.apple.com/auth/keys')) },
    { provide: GOOGLE_JWKS, useFactory: (): JWTVerifyGetKey => createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs')) },
];
