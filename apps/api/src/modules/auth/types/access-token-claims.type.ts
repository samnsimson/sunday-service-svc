export interface AccessTokenClaims {
    sub: string;
    typ: 'access';
    jti: string;
    iss: string;
    aud: string;
    iat: number;
    exp: number;
}
