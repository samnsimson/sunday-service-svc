import { defineConfig } from 'vitest/config';

export default defineConfig({
    resolve: { tsconfigPaths: true },
    test: {
        globals: true,
        root: './',
        include: ['apps/**/test/**/*.e2e-spec.ts'],
        setupFiles: ['./apps/api/test/setup-env.ts'],
        // e2e suites share one Postgres/Redis; run files one after another.
        fileParallelism: false,
        testTimeout: 30_000,
        hookTimeout: 60_000,
    },
});
