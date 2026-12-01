import { randomBytes, type ScryptOptions, scrypt, timingSafeEqual } from 'node:crypto';
import { Injectable } from '@nestjs/common';

const SCHEME = 'scrypt';
const PARAMS = { N: 2 ** 15, r: 8, p: 1 } as const;
const KEY_LENGTH = 64;
const MAX_MEM = 64 * 1024 * 1024;

interface StoredHash {
    params: ScryptOptions;
    salt: Buffer;
    key: Buffer;
}

function derive(password: string, salt: Buffer, params: ScryptOptions, keyLength: number): Promise<Buffer> {
    return new Promise((resolve, reject) => {
        scrypt(password.normalize('NFKC'), salt, keyLength, { ...params, maxmem: MAX_MEM }, (err, key) => (err ? reject(err) : resolve(key)));
    });
}

function format(salt: Buffer, key: Buffer): string {
    return [SCHEME, PARAMS.N, PARAMS.r, PARAMS.p, salt.toString('base64'), key.toString('base64')].join('$');
}

function parse(stored: string): StoredHash | null {
    const [scheme, n, r, p, salt, key] = stored.split('$');
    if (scheme !== SCHEME || !salt || !key) return null;
    return { params: { N: Number(n), r: Number(r), p: Number(p) }, salt: Buffer.from(salt, 'base64'), key: Buffer.from(key, 'base64') };
}

// SPEC-GAP: the spec had no passwords. scrypt from node:crypto avoids a native argon2 dependency.
@Injectable()
export class PasswordHasher {
    private readonly dummy = this.hash(randomBytes(16).toString('hex'));

    async hash(password: string): Promise<string> {
        const salt = randomBytes(16);
        return format(salt, await derive(password, salt, PARAMS, KEY_LENGTH));
    }

    async verify(password: string, stored: string | null): Promise<boolean> {
        const matches = await this.matches(password, stored ?? (await this.dummy));
        return matches && stored !== null;
    }

    private async matches(password: string, stored: string): Promise<boolean> {
        const parsed = parse(stored);
        if (!parsed) return false;
        try {
            const actual = await derive(password, parsed.salt, parsed.params, parsed.key.length);
            return timingSafeEqual(parsed.key, actual);
        } catch {
            return false;
        }
    }
}
