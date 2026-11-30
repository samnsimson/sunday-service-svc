import { defineConfig } from 'vitest/config';

export default defineConfig({
    // Resolves the `@app/*` path aliases declared in tsconfig.json.
    resolve: { tsconfigPaths: true },
    test: {
        globals: true,
        root: './',
        include: ['apps/**/*.spec.ts', 'libs/**/*.spec.ts'],
        exclude: ['**/*.e2e-spec.ts', 'node_modules/**', 'dist/**'],
    },
});
