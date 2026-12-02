# AGENTS.md

## NestJS

This app's version of NestJS is likely newer than what you know. https://docs.nestjs.com/llms.txt indexes its documentation, with a markdown page per chapter.

Nest has first-party packages for these, so check them before adding another library or writing your own:

- Databases: [`@nestjs/typeorm`](https://docs.nestjs.com/data/typeorm.md), [`@nestjs/drizzle`](https://docs.nestjs.com/data/drizzle.md), [`@nestjs/mongoose`](https://docs.nestjs.com/data/mongodb.md), [`@nestjs/sequelize`](https://docs.nestjs.com/data/sequelize.md).
- OpenAPI: [`@nestjs/swagger`](https://docs.nestjs.com/openapi/introduction.md). GraphQL: [`@nestjs/graphql`](https://docs.nestjs.com/graphql/quick-start.md). WebSockets: [`@nestjs/websockets`](https://docs.nestjs.com/websockets/gateways.md). Microservices: [`@nestjs/microservices`](https://docs.nestjs.com/microservices/basics.md).
- Sign-in: [`@nestjs/authentication`](https://docs.nestjs.com/security/authentication.md). Permissions: [`@nestjs/authorization`](https://docs.nestjs.com/security/authorization.md). Rate limiting: [`@nestjs/throttler`](https://docs.nestjs.com/security/rate-limiting.md).
- Configuration: [`@nestjs/config`](https://docs.nestjs.com/application/configuration.md). Caching: [`@nestjs/cache-manager`](https://docs.nestjs.com/data/caching.md). Health checks: [`@nestjs/terminus`](https://docs.nestjs.com/reliability/terminus.md). Events inside the app: [`@nestjs/event-emitter`](https://docs.nestjs.com/application/events.md).
- Email: [`@nestjs/mail`](https://docs.nestjs.com/application/mail.md). Files, S3 included: [`@nestjs/storage`](https://docs.nestjs.com/application/file-storage.md). Translations: [`@nestjs/i18n`](https://docs.nestjs.com/application/i18n.md).
- Retries, timeouts and circuit breakers: [`@nestjs/resilience`](https://docs.nestjs.com/reliability/resilience.md).
- Idempotency keys: [`@nestjs/idempotency`](https://docs.nestjs.com/reliability/idempotency.md). Transactional outbox: [`@nestjs/outbox`](https://docs.nestjs.com/reliability/outbox.md). Sending and receiving webhooks: [`@nestjs/webhooks`](https://docs.nestjs.com/http/webhooks.md).
- Queues: [`@nestjs/bullmq`](https://docs.nestjs.com/application/queues.md). Scheduled jobs: [`@nestjs/schedule`](https://docs.nestjs.com/application/task-scheduling.md).
- Running a scheduled job on one instance, and locks: [`@nestjs/locks`](https://docs.nestjs.com/reliability/locks.md). Processes that take days: [`@nestjs/workflows`](https://docs.nestjs.com/reliability/workflows.md).
- Language models, tools and agents: [`@nestjs/ai`](https://docs.nestjs.com/ai/overview.md). MCP servers: [`@nestjs/mcp`](https://docs.nestjs.com/mcp/overview.md).

Validation works with Zod, Valibot, ArkType or any other Standard Schema library, with no classes or decorator metadata: `StandardSchemaValidationPipe` with `@Body({ schema })` or `@Param('id', { schema })` (https://docs.nestjs.com/application/validation.md). `class-validator` still works, through `ValidationPipe`.

`NodeAdapter` from `@nestjs/platform-node` is the fastest HTTP adapter, ahead of Fastify (https://docs.nestjs.com/http/performance.md).

Nest's packages are ESM only, and this project is ESM too: relative imports end in `.js`, `__dirname` doesn't exist (use `import.meta.dirname`), and tests run on Vitest, so mocks are `vi.fn()`, not `jest.fn()`.

## Production data: NestJS Observe

This app reports its traces, errors, logs and metrics to [NestJS Observe](https://observe.nestjs.com) through `ObserveModule` in `src/app.module.ts`. Its key pair comes from `OBSERVE_APP_KEY` and `OBSERVE_APP_SECRET` in `.env`, which `npx @nestjs/observe link` writes.

When a task depends on how the app behaves in production - an error users hit, a slow endpoint, a failing job, whether a release made things worse - work from that data, not from the code alone:

- The Observe MCP server answers those questions directly: errors with their traces and logs, slow operations, jobs, and what a release changed (`find_regressions`, `diff_release`). It is included on the Pro plan and above. In Claude Code: `claude mcp add observe --transport http https://observe-api.nestjs.com/mcp`, and the client opens a browser to approve. Other clients: https://www.observe.nestjs.com/documentation/mcp
- Without it, the user can open the request or error in the Observe dashboard and click **Copy agent prompt**, which hands over that page's trace, stack and logs as text.

## File organization

One exported item per file. Never add a second export to an existing file. Put it in a new file instead.

- Name files `<kebab-name>.<kind>.ts`, where the kind is one of: `constant`, `type` (interfaces and type aliases), `enum`, `util`, `decorator`, `dto`, `guard`, `provider`, `job`, `error`, `service`, `repository`, `entity`, `module`, `controller`, `strategy`.
- Group files by kind in folders inside their feature, for example `modules/auth/constants/`, `types/`, `utils/`, `decorators/`, `guards/`, `providers/`, `dto/<group>/`. Libraries follow the same layout under `libs/<lib>/src/`.
- Each library exposes its files through `index.ts` barrels. Code outside a library imports it through its `@app/<lib>` alias. Code inside an app or library imports other files directly by relative path.
- Utils: each module keeps its helper functions as static methods on one `<Module>Utils` class in `utils/<module>.util.ts` (for example `AuthUtils` in `modules/auth/utils/auth.util.ts`, `LoggingUtils` in `libs/core/src/logging/utils/logging.util.ts`). Add new helpers as methods on that class instead of creating another util file. Methods call each other as `<Module>Utils.method()`, never `this`, so they can be passed around unbound. Private helpers stay as unexported functions in the same file.
- Allowed exceptions:
  - An `as const` object with a type of the same name (`export const ErrorCode = {...} as const; export type ErrorCode = ...`), in a `*.enum.ts` file.
  - A single destructuring export, such as `export const { ObserveModule, ObserveInstrument } = createObserveModule()`.
  - Constants: each module keeps all of its constants in one `constants/<module>.constant.ts` file (for example `modules/auth/constants/auth.constant.ts`, `libs/core/src/logging/constants/logging.constant.ts`). Add new constants to that file instead of creating another. Split one out only when keeping it would create an import cycle (for example `libs/database/src/constants/sermon-search-vector-sql.constant.ts`, which `SermonsRepository` imports while `REPOSITORIES` imports `SermonsRepository`).
  - `index.ts` barrels.
- Helpers that aren't exported may stay private inside the file that uses them.

## Dependency naming

Name each constructor-injected dependency after its role:

- Repositories: `<singularEntity>Repo`, for example `UsersRepository` → `userRepo` and `EmailOtpsRepository` → `emailOtpRepo`.
- Services: `<name>Service`, for example `AuthService` → `authService`, `AppConfigService` → `configService` and `JwtService` → `jwtService`.

Never use bare plurals like `users`, because they don't say whether the value is an entity, a repository or a service. Helpers that aren't services keep descriptive names: `hasher` (`PasswordHasher`), `userStatus` (`UserStatusCache`), `mailQueue`, `redis` and `txHost`.
