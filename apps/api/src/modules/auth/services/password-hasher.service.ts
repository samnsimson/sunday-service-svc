import { randomBytes, type ScryptOptions, scrypt, timingSafeEqual } from 'node:crypto';
import { Injectable } from '@nestjs/common';

const PARAMS = { N: 2 ** 15, r: 8, p: 1 } as const;
const KEY_LENGTH = 64;
const MAX_MEM = 64 * 1024 * 1024;

function derive(password: string, salt: Buffer, options: ScryptOptions, keyLength: number): Promise<Buffer> {
    return new Promise((resolve, reject) => {
        scrypt(password.normalize('NFKC'), salt, keyLength, { ...options, maxmem: MAX_MEM }, (err, key) => (err ? reject(err) : resolve(key)));
    });
}

// SPEC-GAP: the spec had no passwords. scrypt from node:crypto avoids a native argon2 dependency.
@Injectable()
export class PasswordHasher {
    private readonly dummy = this.hash(randomBytes(16).toString('hex'));

    async hash(password: string): Promise<string> {
        const salt = randomBytes(16);
        const key = await derive(password, salt, PARAMS, KEY_LENGTH);
        return ['scrypt', PARAMS.N, PARAMS.r, PARAMS.p, salt.toString('base64'), key.toString('base64')].join('$');
    }

    async verify(password: string, stored: string | null): Promise<boolean> {
        const [scheme, n, r, p, salt, key] = (stored ?? (await this.dummy)).split('$');
        if (scheme !== 'scrypt' || !salt || !key) return false;
        const expected = Buffer.from(key, 'base64');
        const actual = await derive(password, Buffer.from(salt, 'base64'), { N: Number(n), r: Number(r), p: Number(p) }, expected.length);
        return timingSafeEqual(expected, actual) && stored !== null;
    }
}
