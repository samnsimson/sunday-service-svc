// Loaded before every e2e file. Points the app at the compose services, on a separate
// database (`selah_test`, created by docker/postgres/init) and Redis db 15.
// Override with E2E_DATABASE_URL / E2E_REDIS_URL (e.g. in CI).
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = process.env.E2E_DATABASE_URL ?? 'postgres://selah:selah@localhost:5433/selah_test';
process.env.REDIS_URL = process.env.E2E_REDIS_URL ?? 'redis://localhost:6379/15';
process.env.DATABASE_LOGGING = 'false';
