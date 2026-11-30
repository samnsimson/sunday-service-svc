# sunday-service-svc

Backend for **Selah**: records a sermon on the phone and turns it into notes. NestJS 12 monorepo, ESM, Bun, Vitest.
The build spec is [docs/SPEC.md](docs/SPEC.md).

```text
apps/api       HTTP API (/v1, /health, /docs)
apps/worker    background pipeline + maintenance (no HTTP)
libs/core      config (Zod env), errors + global filter, request ids, log redaction, Redis client
libs/database  TypeORM entities, migrations, data source, transaction helper
libs/contracts Zod schemas, enums, error codes (framework-free)
libs/bible     book table, reference parser, verse lookup (framework-free)
libs/ai | storage | queue | mail
```

## Run locally

```bash
bun install
cp .env.example .env          # then fill in OBSERVE_* if you use Observe
docker compose up -d          # postgres (host port 5433), redis, S3 (RustFS) + bucket
bun run migration:run
bun run start:api             # http://localhost:3000/health and /docs
bun run start:worker
```

## Checks (all must pass before a phase is done)

```bash
bun run lint
bunx tsc --noEmit -p tsconfig.json
bun run test                  # unit
bun run test:e2e              # needs `docker compose up -d`; uses the selah_test database
```

## Migrations

Schema changes only go through migrations (`synchronize` is off everywhere). The TypeORM CLI runs under Bun against
[libs/database/src/data-source.ts](libs/database/src/data-source.ts).

```bash
bun run migration:generate libs/database/src/migrations/AddSomething   # then add it to migrations/index.ts
bun run migration:run
bun run migration:revert
```

Entities and migrations are listed explicitly in `entities/index.ts` and `migrations/index.ts`, because the apps are
bundled with rspack and can't glob-load files.
