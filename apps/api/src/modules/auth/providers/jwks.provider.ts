import { createRemoteJWKSet, type JWTVerifyGetKey } from 'jose';
import { APPLE_JWKS, GOOGLE_JWKS } from '../constants/auth.constant.js';

export const JWKS_PROVIDERS = [
    { provide: APPLE_JWKS, useFactory: (): JWTVerifyGetKey => createRemoteJWKSet(new URL('https://appleid.apple.com/auth/keys')) },
    { provide: GOOGLE_JWKS, useFactory: (): JWTVerifyGetKey => createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs')) },
];
