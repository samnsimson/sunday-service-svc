# sunday-service-svc

Backend for **Selah**: records a sermon on the phone and turns it into notes. NestJS 12 monorepo, ESM, Bun.
The build spec is [docs/SPEC.md](docs/SPEC.md).

```text
apps/api       HTTP API (/v1, /health, /docs)
apps/worker    background pipeline + maintenance (no HTTP)
libs/core      config (class-validator env classes), errors + global filter, validation pipe, request ids, log redaction, Redis client
libs/database  TypeORM entities, repositories, migrations, data source, CLS transactions
libs/contracts shared enums, error codes, constants (framework-free)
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
bun run build
```

Automated tests are deferred for now: there are no unit or e2e specs. Vitest is still installed and `bun run test`
passes with no test files, so specs can be added back later. Until then, verify changes by hand through Swagger
(`/docs`) or curl against `docker compose`.

## API contracts

Requests and responses are class-validator DTOs with `@ApiProperty` (in each module's `dto/` folder). The OpenAPI
document at `http://localhost:3000/docs/openapi.json` is the contract: generate the client and types from it with
hey-api (`npx @hey-api/openapi-ts -i http://localhost:3000/docs/openapi.json -o <out>`). Zod is only used with the
AI SDK.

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
