import { appConfig } from './app.config.js';
import { databaseConfig } from './database.config.js';
import { httpConfig } from './http.config.js';
import { observeConfig } from './observe.config.js';
import { EnvValidationError } from './parse-env.js';
import { redisConfig } from './redis.config.js';

// registerAs() returns the factory itself, so each domain can be called directly.
describe('config domains', () => {
    afterEach(() => {
        vi.unstubAllEnvs();
    });

    describe('appConfig', () => {
        it('defaults to development', () => {
            vi.stubEnv('NODE_ENV', undefined);
            expect(appConfig()).toEqual({ nodeEnv: 'development', isProduction: false, isDevelopment: true, isTest: false });
        });

        it('derives the flags from NODE_ENV', () => {
            vi.stubEnv('NODE_ENV', 'production');
            expect(appConfig()).toMatchObject({ nodeEnv: 'production', isProduction: true, isTest: false });
        });

        it('rejects an unknown NODE_ENV', () => {
            vi.stubEnv('NODE_ENV', 'staging');
            expect(() => appConfig()).toThrow(/appConfig[\s\S]*NODE_ENV/);
        });
    });

    describe('httpConfig', () => {
        it('applies defaults', () => {
            vi.stubEnv('PORT', undefined);
            vi.stubEnv('CORS_ORIGINS', undefined);
            expect(httpConfig()).toEqual({ port: 3000, corsOrigins: [] });
        });

        it('coerces PORT and splits CORS_ORIGINS', () => {
            vi.stubEnv('PORT', '8080');
            vi.stubEnv('CORS_ORIGINS', 'https://selah.app, https://www.selah.app,');
            expect(httpConfig()).toEqual({ port: 8080, corsOrigins: ['https://selah.app', 'https://www.selah.app'] });
        });

        it('rejects an out-of-range PORT', () => {
            vi.stubEnv('PORT', '70000');
            expect(() => httpConfig()).toThrow(/PORT/);
        });
    });

    describe('databaseConfig', () => {
        it('parses the URL and the logging flag', () => {
            vi.stubEnv('DATABASE_URL', 'postgres://selah:selah@localhost:5433/selah');
            vi.stubEnv('DATABASE_LOGGING', 'true');
            expect(databaseConfig()).toEqual({ url: 'postgres://selah:selah@localhost:5433/selah', logging: true });
        });

        it('defaults logging to false', () => {
            vi.stubEnv('DATABASE_URL', 'postgresql://localhost/selah');
            vi.stubEnv('DATABASE_LOGGING', undefined);
            expect(databaseConfig().logging).toBe(false);
        });

        it('fails fast when DATABASE_URL is missing or not postgres', () => {
            vi.stubEnv('DATABASE_URL', undefined);
            expect(() => databaseConfig()).toThrow(EnvValidationError);
            vi.stubEnv('DATABASE_URL', 'mysql://x@localhost/db');
            expect(() => databaseConfig()).toThrow(/DATABASE_URL/);
        });

        it('never echoes values in the error message', () => {
            vi.stubEnv('DATABASE_URL', 'not-a-url-hunter2');
            expect(() => databaseConfig()).toThrow(expect.objectContaining({ message: expect.not.stringContaining('hunter2') }));
        });
    });

    describe('redisConfig', () => {
        it('accepts redis:// and rediss://, rejects others', () => {
            vi.stubEnv('REDIS_URL', 'rediss://cache:6380/2');
            expect(redisConfig()).toEqual({ url: 'rediss://cache:6380/2' });
            vi.stubEnv('REDIS_URL', 'http://localhost:6379');
            expect(() => redisConfig()).toThrow(/REDIS_URL/);
        });
    });

    describe('observeConfig', () => {
        it('treats keys as optional', () => {
            vi.stubEnv('OBSERVE_APP_KEY', undefined);
            vi.stubEnv('OBSERVE_APP_SECRET', undefined);
            expect(observeConfig()).toEqual({ appKey: undefined, appSecret: undefined });
        });
    });
});
