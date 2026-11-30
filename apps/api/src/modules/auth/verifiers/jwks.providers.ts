import { createRemoteJWKSet, type JWTVerifyGetKey } from 'jose';

export const APPLE_JWKS = Symbol('APPLE_JWKS');
export const GOOGLE_JWKS = Symbol('GOOGLE_JWKS');

export const APPLE_ISSUER = 'https://appleid.apple.com';
export const GOOGLE_ISSUERS = ['accounts.google.com', 'https://accounts.google.com'];

export const JWKS_PROVIDERS = [
    { provide: APPLE_JWKS, useFactory: (): JWTVerifyGetKey => createRemoteJWKSet(new URL('https://appleid.apple.com/auth/keys')) },
    { provide: GOOGLE_JWKS, useFactory: (): JWTVerifyGetKey => createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs')) },
];
