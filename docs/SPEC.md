# Selah backend — build spec (`sunday-service-svc`)

> Spec for Claude Code. Read it fully before writing code, then build **one phase at a time** (section 15) and stop at the end of each phase so the developer can review.
>
> Companion docs:
> - Mobile app spec ("Selah — Expo React Native Build Spec"): https://claude.ai/artifact/M1acMVnznkRfBbbPyXpPSq
> - Screen designs (incl. the sign-in flow): https://claude.ai/artifact/5mEp6pRaVqJsK15Lf5VHQ7
>
> Where this spec and the mobile spec disagree about the backend, **this spec wins**. The mobile spec was written for Supabase Auth, RLS and Edge Functions. Those are replaced here by a NestJS API + worker with our own auth.

---

## 1. What the backend does

Selah records a Sunday sermon on the phone and turns it into notes (summary, key points, Bible verses, quotes, takeaways). The backend:

1. Signs users in: Apple, Google, a 6-digit email code, or email + password. Issues our own JWT access tokens and rotating refresh tokens.
2. Takes audio uploads in chunks (direct to object storage through presigned URLs).
3. Runs a background pipeline: merge audio → transcribe → find the sermon segment → extract verses → generate notes → save. It reports status as it goes.
4. Serves sermons, notes, edits (with "restore AI original"), library search and the verse index.
5. Creates public read-only share links.

---

## 2. Ground rules for Claude Code

- **Read `AGENTS.md` first.** This project uses **NestJS 12, ESM only, Vitest, oxlint, bun**. Your training data is probably older. Check https://docs.nestjs.com/llms.txt for any Nest API you use. Relative imports end in `.js`. Use `import.meta.dirname`, not `__dirname`. Mocks are `vi.fn()`.
- **Install with bun:** `bun add <pkg>` / `bun add -d <pkg>`.
- **Decisions already made by the developer (don't swap them):**
  - **Auth** is hand-rolled with **Passport** (`@nestjs/passport`, `passport-jwt`, `passport-custom`) and **JWT** (`@nestjs/jwt`). Don't use `@nestjs/authentication` or a hosted auth provider.
  - **Database** is **PostgreSQL via TypeORM** (`@nestjs/typeorm`, `typeorm`, `pg`). Don't use Drizzle or Prisma.
  - **AI** is the **Vercel AI SDK** (`ai` + `@ai-sdk/*` providers). Don't use `@nestjs/ai` or raw provider SDKs.
  - **Validation** uses **class-validator + class-transformer DTO classes** through Nest's global `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`, `transform`). Every DTO property also carries `@ApiProperty`, because the mobile app's client and types are generated from the OpenAPI document with **hey-api** (`@hey-api/openapi-ts`). **Zod is used only with the Vercel AI SDK** (structured output schemas in `libs/ai`).
  - **Queue** is **BullMQ** (`@nestjs/bullmq`) on Redis.
- **First-party Nest packages to prefer** (per `AGENTS.md`):
  - `@nestjs/config`, `@nestjs/throttler`, `@nestjs/terminus`, `@nestjs/swagger`, `@nestjs/schedule`
  - `@nestjs/mail` (OTP emails), `@nestjs/storage` (S3), if they fit. If either doesn't support what's needed (presigned PUT/GET URLs for storage), wrap the AWS SDK v3 instead and leave a `// SPEC-GAP:` note.
- **Repository pattern is mandatory.** Controllers → services → repositories. Controllers never touch TypeORM. Services never call `DataSource`/`EntityManager` directly, except through a transaction helper from `libs/database`.
- **Every query is scoped to the current user.** A resource owned by someone else returns **404**, not 403.
- When this spec is silent, choose the simplest standard Nest approach and leave a `// SPEC-GAP:` comment.
- Never log tokens, OTP codes, refresh tokens, presigned URLs, transcript text or audio paths with user ids. Redact them in logs and Observe.

---

## 3. Tech stack

| Area | Choice |
| --- | --- |
| Runtime | Node 22+ LTS, TypeScript strict, ESM |
| Framework | NestJS 12, monorepo mode (`apps/` + `libs/`) |
| HTTP adapter | Keep `@nestjs/platform-express` for now (Passport + SSE well-trodden). `NodeAdapter` can be evaluated later. |
| DB | PostgreSQL 16+, TypeORM, `pg`, migrations only (`synchronize: false`) |
| Cache / queue | Redis 7, BullMQ via `@nestjs/bullmq` |
| Auth | Passport (`passport-jwt`, `passport-custom`), `@nestjs/jwt`, `jose` (Apple/Google ID-token verification via JWKS), password hashing with `scrypt` from `node:crypto` (no native dependency) |
| Validation | class-validator + class-transformer DTOs, global `ValidationPipe`. Zod only for AI SDK schemas (`libs/ai`) |
| AI | Vercel AI SDK `ai` + `@ai-sdk/anthropic` (notes) + a transcription provider package (see 10.3) |
| Storage | S3-compatible (AWS S3 in prod, MinIO locally) |
| Email | `@nestjs/mail` with a transactional provider (Postmark / Resend / SES) |
| Audio | `ffmpeg` binary in the worker image (`fluent-ffmpeg` not required; spawn `ffmpeg` directly) |
| Docs | `@nestjs/swagger` OpenAPI at `/docs` (non-prod only) |
| Observability | NestJS Observe (already wired in `app.module.ts`) |
| Tests | Deferred for now (see 13). Vitest is installed for when specs are added back. |
| Lint/format | oxlint (`bun run lint`), Prettier |

---

## 4. Monorepo layout (standard Nest monorepo)

Convert the starter into Nest **monorepo mode**:
- `nest g app api` and `nest g app worker`
- move the current `src/` into `apps/api`
- add libraries with `nest g library <name>`

Path aliases are `@app/<lib>`. Vitest already resolves tsconfig paths.

```text
sunday-service-svc/
  apps/
    api/
      src/
        main.ts                      # bootstrap: Observe, global pipes/filters, versioning (/v1), CORS, helmet, swagger
        app.module.ts
        modules/
          auth/
            auth.module.ts
            auth.controller.ts       # /v1/auth/*
            auth.service.ts          # issue/rotate/revoke tokens, sign-in orchestration
            otp.service.ts           # create/verify email codes
            token.service.ts         # sign access JWT, mint/hash refresh tokens
            verifiers/
              apple-id-token.verifier.ts
              google-id-token.verifier.ts
            strategies/
              jwt.strategy.ts        # 'jwt' — Bearer access token
              apple.strategy.ts      # 'apple' — passport-custom
              google.strategy.ts     # 'google' — passport-custom
              email-otp.strategy.ts  # 'email-otp' — passport-custom
            guards/
              jwt-auth.guard.ts      # global (APP_GUARD), honours @Public()
              apple-auth.guard.ts / google-auth.guard.ts / email-otp-auth.guard.ts
            decorators/
              public.decorator.ts
              current-user.decorator.ts
          users/
            users.module.ts
            users.controller.ts      # /v1/me
            users.service.ts
          sermons/
            sermons.module.ts
            sermons.controller.ts    # /v1/sermons
            sermons.service.ts
            points.controller.ts     # /v1/sermons/:id/points
            points.service.ts
            takeaways.controller.ts
            takeaways.service.ts
            sermon-events.controller.ts  # SSE status stream
          uploads/
            uploads.module.ts
            uploads.controller.ts    # chunk presign / complete / finish
            uploads.service.ts
          verses/
            verses.module.ts
            verses.controller.ts     # /v1/verses
            verses.service.ts
          share-links/
            share-links.module.ts
            share-links.controller.ts   # authed create/revoke + public GET /s/:id
            share-links.service.ts
          devices/
            devices.module.ts        # Expo push tokens
            devices.controller.ts
            devices.service.ts
          health/
            health.controller.ts     # terminus: db, redis
    worker/
      src/
        main.ts                      # NestFactory.createApplicationContext (no HTTP)
        worker.module.ts
        processing/
          processing.module.ts
          process-sermon.processor.ts      # @Processor('sermon-processing')
          steps/
            merge-audio.step.ts
            transcribe.step.ts
            find-segment.step.ts
            extract-verses.step.ts
            generate-notes.step.ts
            save-notes.step.ts
          status-publisher.service.ts      # writes status + publishes Redis event
          push-notifier.service.ts         # Expo push on ready/failed
        maintenance/
          cleanup.scheduler.ts             # @nestjs/schedule: expire OTPs, prune revoked tokens, abandoned uploads
  libs/
    core/            # config (class-validator env classes), errors + exception filter, validation pipe, logger helpers, clock, ids, pagination
    database/        # TypeORM config, naming strategy, base entity, entities, repositories, migrations, transaction helper
    contracts/       # shared enums, error codes and constants (framework-free; no request/response schemas)
    bible/           # book table, reference parser, verse lookup (KJV/WEB JSON assets), OSIS helpers
    ai/              # AI SDK wiring: model registry, transcription service, notes generator, verse extractor, prompts
    storage/         # S3 client wrapper: presign PUT/GET, head, copy, delete, key builders
    queue/           # queue names, job payload schemas, BullMQ module config shared by api + worker
    mail/            # account email templates (sign-in code, verification, password reset, welcome) + sender
  docker-compose.yml # postgres, redis, minio (+ createbuckets)
  docs/SPEC.md       # this file
```

Rules for libraries:
- `libs/contracts` and `libs/bible` are **framework-free** (no Nest imports).
- Request/response DTOs live in each api module's `dto/` folder (`modules/<name>/dto/*.dto.ts`), next to `controllers/`, `services/` and `types/`.
- The other libs export Nest modules (`CoreModule`, `DatabaseModule`, `StorageModule`, `AiModule`, `QueueModule`, `MailModule`) plus their services.
- `apps/api` and `apps/worker` must never import from each other. Anything shared lives in `libs/`.

---

## 5. Configuration

`libs/core/config` has one file per config domain (`registerAs('databaseConfig', …)`, …). Each declares its env vars as a class-validator class and validates them inside its factory, so boot fails fast on a bad value. Code reads config through `ConfigService<AppConfig, true>` (`config.get('databaseConfig', { infer: true })`); nothing else reads `process.env`. Feature-only domains (auth, mail) are loaded with `ConfigModule.forFeature()` in the module that needs them.

| Var | Example / notes |
| --- | --- |
| `NODE_ENV` | `development` / `test` / `production` |
| `PORT` | `3000` |
| `DATABASE_URL` | `postgres://selah:selah@localhost:5432/selah` |
| `REDIS_URL` | `redis://localhost:6379` |
| `JWT_ACCESS_SECRET` | ≥ 32 random bytes (HS256). See 7.3 for rotation. |
| `JWT_ACCESS_TTL` | `15m` |
| `JWT_ISSUER` / `JWT_AUDIENCE` | `selah-api` / `selah-app` |
| `REFRESH_TOKEN_TTL_DAYS` | `30` |
| `OTP_HMAC_SECRET` | ≥ 32 random bytes |
| `OTP_TTL_MINUTES` | `10` |
| `APPLE_BUNDLE_IDS` | comma list, e.g. `com.selah.app` (audience for Apple ID tokens) |
| `GOOGLE_CLIENT_IDS` | comma list of iOS/Android/web OAuth client IDs |
| `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_FORCE_PATH_STYLE` | MinIO locally |
| `MAIL_FROM`, `MAIL_PROVIDER_API_KEY` | OTP emails |
| `ANTHROPIC_API_KEY` | notes + verse extraction |
| `AI_NOTES_MODEL` | Claude model id, configured, never hard-coded |
| `TRANSCRIPTION_PROVIDER` / `TRANSCRIPTION_API_KEY` / `TRANSCRIPTION_MODEL` | see 10.3 |
| `EXPO_ACCESS_TOKEN` | optional, Expo push |
| `PUBLIC_SHARE_BASE_URL` | `https://selah.app/s` |
| `CORS_ORIGINS` | share page origin(s) only; the mobile app doesn't need CORS |

Commit a `.env.example`. Never commit `.env`.

---

## 6. Data model (TypeORM)

### 6.1 Conventions
- All entities live in `libs/database/src/entities/`. Use a snake_case naming strategy: tables `snake_case` plural, columns `snake_case`.
- Primary keys are `uuid` with `default: () => 'gen_random_uuid()'`.
- `created_at` / `updated_at` come from `@CreateDateColumn` / `@UpdateDateColumn` with `timestamptz`.
- Soft delete uses `@DeleteDateColumn deleted_at` where marked.
- **ESM + TypeORM relations:** wrap relation property types in `Relation<T>` (`import type { Relation } from 'typeorm'`) to avoid circular-import crashes under ESM.
- Migrations live in `libs/database/src/migrations/`, generated with the TypeORM CLI against an ESM `data-source.ts`. Add scripts: `migration:generate`, `migration:run`, `migration:revert`. Raw SQL is fine in migrations for `tsvector`, GIN indexes, `citext`, enums and check constraints.
- `synchronize: false` everywhere.

### 6.2 Tables

**users**
- `id`
- `email citext unique null`
- `email_verified_at timestamptz null`
- `password_hash text null` (`scrypt$N$r$p$salt$hash`; never selected by default; cleared when another provider first verifies the email)
- `display_name text null`
- `church text null`
- `default_preacher text null`
- `translation text not null default 'KJV'` (check in `KJV`, `WEB`)
- `delete_audio_after_ready bool default false`
- `created_at`, `updated_at`, `deleted_at`

**auth_identities**
- `id`
- `user_id → users on delete cascade`
- `provider text check in ('apple','google','email')`
- `provider_subject text` (Apple `sub`, Google `sub`, or the lower-cased email for `email`)
- `email citext null`
- `created_at`
- `last_used_at`
- unique `(provider, provider_subject)`

**email_otps**
- `id`
- `email citext`
- `purpose text default 'sign_in'` (check in `sign_in`, `verify_email`, `reset_password`)
- `code_hash text` (HMAC, never the code)
- `expires_at`
- `attempts int default 0`
- `consumed_at null`
- `requested_ip inet null`
- `created_at`
- index `(email, purpose, created_at desc)`

**refresh_tokens**
- `id`
- `user_id → users cascade`
- `family_id uuid` (one family per sign-in session)
- `token_hash text unique` (SHA-256 of the opaque token)
- `expires_at`
- `revoked_at null`
- `revoked_reason text null`
- `replaced_by_id uuid null`
- `user_agent text null`
- `ip inet null`
- `created_at`, `last_used_at null`

**devices**
- `id`
- `user_id`
- `expo_push_token text unique`
- `platform text`
- `created_at`, `last_seen_at`

**sermons**
- `id`
- `user_id`
- `title text null`
- `preacher text null`, `church text null`, `series text null`
- `main_passage text null`
- `recorded_at timestamptz`
- `duration_ms int null`
- `status sermon_status` (enum: `recording`, `uploading`, `transcribing`, `extracting`, `summarizing`, `ready`, `failed`)
- `failed_step text null`
- `error_code text null`
- `summary text null`, `summary_ai text null`
- `audio_key text null`
- `transcript jsonb null` (`[{startMs,endMs,speaker,text}]`)
- `sermon_start_ms int null`, `sermon_end_ms int null`
- `search_vector tsvector`, with a GIN index. Maintained by `save-notes` (or a trigger) from title + summary + points + transcript.
- `processing_attempts int default 0`
- `created_at`, `updated_at`, `deleted_at`
- index `(user_id, recorded_at desc)`

**audio_chunks**
- `id`
- `sermon_id → sermons cascade`
- `index int`
- `storage_key text`
- `content_type text`
- `size_bytes int`
- `duration_ms int null`
- `uploaded_at null`
- unique `(sermon_id, index)`

**sermon_points**
- `id`, `sermon_id`, `user_id`
- `position int`
- `text text`
- `ai_text text null` (null = user's own point)
- `highlights jsonb default '[]'`
- `start_ms int null`
- `verse_refs text[] default '{}'`
- `edited_at null`
- `deleted_at null`

**sermon_verses**
- `id`, `sermon_id`, `user_id`
- `ref text` (OSIS-like `JHN.15.5` or range `GAL.5.22-GAL.5.23`)
- `book text`, `chapter int`
- `display text`
- `start_ms null`, `end_ms null`
- `position int`
- index `(user_id, book, chapter)`

**sermon_quotes**
- `id`, `sermon_id`, `user_id`
- `text`
- `start_ms null`
- `marked_by_user bool`

**sermon_takeaways**
- `id`, `sermon_id`, `user_id`
- `text`
- `done bool`
- `position int`

**sermon_marks**
- `id`, `sermon_id`, `user_id`
- `at_ms int`
- `note text null`

**share_links**
- `id text pk` (10-char random base62)
- `sermon_id`, `user_id`
- `include jsonb` (`{summary, points, verses}`)
- `created_at`
- `revoked_at null`

**processing_runs** (audit/debug, optional but recommended)
- `id`
- `sermon_id`
- `step text`
- `status text`
- `started_at`, `finished_at`
- `error text null`
- `meta jsonb` (provider, model, tokens, durations; **no transcript text**)

### 6.3 Repositories
One repository class per aggregate, in `libs/database/src/repositories/`:
- `UsersRepository`
- `AuthIdentitiesRepository`
- `EmailOtpsRepository`
- `RefreshTokensRepository`
- `DevicesRepository`
- `SermonsRepository` (includes points/verses/quotes/takeaways/marks loading and saving notes in one transaction)
- `AudioChunksRepository`
- `ShareLinksRepository`
- `ProcessingRunsRepository`

Each one:
- is `@Injectable()` and wraps `Repository<Entity>` injected via `@InjectRepository`
- exposes **intention-revealing methods** (`findOwnedById(userId, id)`, `listForLibrary(userId, query)`, `replaceNotes(sermonId, notes)`), never the raw TypeORM repository
- takes `userId` as the first argument on every user-data method and adds it to the `WHERE`
- supports transactions through `TransactionHelper.run(async (manager) => …)`, where repositories accept an optional `EntityManager`

---

## 7. Authentication (hand-rolled, Passport + JWT)

### 7.1 Tokens
- **Access token:**
  - JWT HS256, 15 min
  - claims: `sub` (user id), `typ: 'access'`, `jti`, `iss`, `aud`, `iat`, `exp`
  - signed with `@nestjs/jwt`
- **Refresh token:**
  - opaque, 32 random bytes, base64url, **not a JWT**
  - stored only as a SHA-256 hash in `refresh_tokens`
  - 30 days
  - rotated on every use
- **Rotation and reuse detection:**
  - On `/auth/refresh`, find the hash. If it is valid and unrevoked: revoke it (`replaced_by_id`), issue a new one in the same `family_id`, and return both tokens.
  - If the presented token is **already revoked** (reuse): revoke the **whole family** and return 401 `REFRESH_TOKEN_REUSED`.
- **Mobile storage note** (for the app spec): tokens go in `expo-secure-store`. The app refreshes on 401 with a single-flight lock.

### 7.2 Sign-in flows (map to the designed screens)

| Screen | Endpoint | Passport strategy |
| --- | --- | --- |
| Welcome → Continue with Apple | `POST /v1/auth/apple` `{ identityToken, rawNonce?, fullName? }` | `apple` (passport-custom) |
| Welcome → Continue with Google | `POST /v1/auth/google` `{ idToken }` | `google` (passport-custom) |
| Email → Send code | `POST /v1/auth/email/start` `{ email }` → **202** always | none (`@Public()`) |
| Verify code → Verify and continue | `POST /v1/auth/email/verify` `{ email, code }` | `email-otp` (passport-custom) |
| Password → Create account | `POST /v1/auth/password/sign-up` `{ email, password, displayName? }` → **202** always | none (`@Public()`) |
| Password → Confirm email | `POST /v1/auth/password/verify-email` `{ email, code, password }` → session | none (`@Public()`) |
| Password → Resend code | `POST /v1/auth/password/resend-verification` `{ email }` → **202** always | none (`@Public()`) |
| Password → Sign in | `POST /v1/auth/password/sign-in` `{ email, password }` | `password` (passport-custom) |
| Password → Forgot password | `POST /v1/auth/password/forgot` `{ email }` → **202** always | none (`@Public()`) |
| Password → Reset password | `POST /v1/auth/password/reset` `{ email, code, password }` → **204** | none (`@Public()`) |
| any → token refresh | `POST /v1/auth/refresh` `{ refreshToken }` | none (`@Public()`) |
| Me → Sign out | `POST /v1/auth/logout` `{ refreshToken }` | `jwt` |
| Me → Sign out everywhere | `POST /v1/auth/logout-all` | `jwt` |
| Profile (step 1) | `PATCH /v1/me` `{ displayName?, church?, translation? }` | `jwt` |

All sign-in responses return `{ accessToken, accessTokenExpiresAt, refreshToken, user, isNewUser }`. The app shows Profile setup when `isNewUser` is true.

**Apple** (`AppleIdTokenVerifier`):
- `jose.createRemoteJWKSet(new URL('https://appleid.apple.com/auth/keys'))`
- verify `iss = https://appleid.apple.com`, `aud ∈ APPLE_BUNDLE_IDS`, `exp`
- if `rawNonce` is sent, check `nonce == sha256(rawNonce)`
- use `sub` as the subject and keep `email` if present. Apple sends the name only on first sign-in, so save `fullName` then.
- JWKS is cached by jose; keep a module-level instance.

**Google** (`GoogleIdTokenVerifier`):
- `jose` with JWKS `https://www.googleapis.com/oauth2/v3/certs`
- verify `iss ∈ {accounts.google.com, https://accounts.google.com}`, `aud ∈ GOOGLE_CLIENT_IDS`, `email_verified === true`
- `sub` is the subject

**Email OTP** (`OtpService`):
- 6-digit code from `crypto.randomInt(0, 1_000_000)`, zero-padded
- store `HMAC-SHA256(OTP_HMAC_SECRET, lower(email) + ':' + code)`
- valid for 10 min; a new request invalidates older unconsumed codes for that email
- max **5** attempts per code, then it's dead
- compare with `crypto.timingSafeEqual`
- on success: mark consumed, set `users.email_verified_at`
- `/email/start` always returns 202, whether or not the email exists (no account enumeration)
- throttle **3 per 10 min per email** and **10 per hour per IP** (`@nestjs/throttler` with Redis storage and a custom tracker for the email key)
- the email template matches the app's tone, with the code large and copy-friendly

**Email + password** (`PasswordAuthService`):
- passwords are 8–128 characters, hashed with scrypt (N=2^15, r=8, p=1); unknown emails still run a hash so timing doesn't reveal accounts
- verification and reset codes use `OtpService` with their own `purpose`, so a code for one purpose never works for another
- sign-up on an unverified email replaces its password and sends a new code; on a verified email it does nothing (still 202)
- no session until the email is verified: password sign-in on an unverified account returns 403 `EMAIL_NOT_VERIFIED`; wrong credentials return 401 `INVALID_CREDENTIALS`
- verify-email needs the code **and** the sign-up password (a later sign-up on the same unverified email replaces the password, so the code alone must not verify someone else's password); it marks the email verified and returns a session with `isNewUser: true`
- forgot-password sends a reset code to any active account, including Apple/Google/code-only accounts, which lets them set a password
- reset sets the password, marks the email verified, and revokes every refresh token (`password_reset`)
- sign-up, resend and forgot use the OTP throttles; sign-in allows 10 per 15 min per email and 30 per hour per IP

**Emails** go through the `mail` BullMQ queue and are sent by the worker: sign-in code, verification code, password reset code, and a welcome email when a new user with an email is created (after the transaction commits; job id `welcome-{userId}`).

**Account linking:**
- A sign-in finds `auth_identities` by `(provider, subject)`.
- If none exists and the verified email matches an existing user, **link** to that user (Apple/Google emails count as verified; Apple private-relay addresses simply won't match).
- Otherwise create a new user.
- Everything happens in one transaction.

### 7.3 Passport wiring
- `JwtStrategy` (`passport-jwt`, `ExtractJwt.fromAuthHeaderAsBearerToken()`):
  - validates `typ === 'access'`, `iss` and `aud`
  - loads the user (with a short Redis cache) and rejects deleted users
  - returns `{ id }` as `req.user`
- `JwtAuthGuard` is registered as a **global `APP_GUARD`**. Routes opt out with `@Public()`. `@CurrentUser()` reads `req.user`.
- The custom strategies (`apple`, `google`, `email-otp`) call their verifier, then `AuthService.signInWithIdentity(...)`, and attach the resulting session to `req.user`. Controllers just return it.
- Secret rotation (later): support `JWT_ACCESS_SECRET_PREVIOUS` for verification during a rotation window.

### 7.4 Account deletion (required for App Store)
- `DELETE /v1/me` soft-deletes the user, then a job hard-deletes after 7 days:
  - all sermons and storage objects
  - identities
  - refresh tokens
- Revokes all refresh tokens immediately.
- `// SPEC-GAP:` Apple's token revocation (`/auth/revoke`) needs the Sign in with Apple private key. Add it when that key is configured.

---

## 8. API surface (v1)

- URI versioning `/v1`.
- JSON with camelCase fields. Map snake_case DB rows to contract types in services, never in controllers.
- **Errors** use one shape from a global exception filter: `{ statusCode, code, message, details? }`. `code` comes from an enum in `libs/contracts` (`VALIDATION_FAILED`, `UNAUTHORIZED`, `REFRESH_TOKEN_REUSED`, `OTP_INVALID`, `OTP_EXPIRED`, `OTP_LOCKED`, `INVALID_CREDENTIALS`, `EMAIL_NOT_VERIFIED`, `NOT_FOUND`, `UPLOAD_INCOMPLETE`, `RATE_LIMITED`, …).
- **Pagination** is cursor-based: `?cursor=&limit=` (max 50), returning `{ items, nextCursor }`.

| Method & path | Purpose |
| --- | --- |
| `GET /v1/me` · `PATCH /v1/me` · `DELETE /v1/me` | Profile (name, church, translation, delete-audio setting) |
| `POST /v1/devices` · `DELETE /v1/devices/:token` | Register / remove Expo push token |
| `POST /v1/sermons` | Create at record start → `{ id, status: 'recording' }`. Body: `{ recordedAt, clientId }` (`clientId` makes it idempotent for offline retries) |
| `GET /v1/sermons?query=&filter=highlights&cursor=` | Library. Full-text over `search_vector` (`websearch_to_tsquery('english', …)`) with `ts_headline` snippets. Newest first. |
| `GET /v1/sermons/:id` | Sermon + points + verses + quotes + takeaways + marks (no transcript) |
| `GET /v1/sermons/:id/transcript` | Transcript segments |
| `PATCH /v1/sermons/:id` | Rename, preacher, church, series, sermon segment bounds |
| `DELETE /v1/sermons/:id` | Soft delete + schedule storage cleanup |
| `POST /v1/sermons/:id/chunks` | `{ index, contentType, sizeBytes }` → `{ uploadUrl, headers, expiresAt }` (presigned PUT, 15 min; `audio/mp4` / `audio/m4a` only, max 30 MB per chunk) |
| `POST /v1/sermons/:id/chunks/:index/complete` | Server `HEAD`s the object, checks size/type, sets `uploaded_at` |
| `POST /v1/sermons/:id/finish` | `{ durationMs, marks: [{atMs, note?}] }` → checks every chunk `0..n-1` is uploaded, saves marks, sets status `uploading`, enqueues processing. **Idempotent.** |
| `POST /v1/sermons/:id/retry` | Re-enqueue a `failed` sermon from `failed_step` |
| `GET /v1/sermons/:id/status` | `{ status, failedStep?, versesFound? }` (polling fallback) |
| `GET /v1/sermons/:id/events` | **SSE** stream of status changes (Bearer auth; heartbeats every 20 s; closes on `ready`/`failed`) |
| `GET /v1/sermons/:id/audio-url?startMs=` | Short-lived presigned GET for playback / clip |
| `POST /v1/sermons/:id/points` | Add the user's own point → returns the point (no `aiText`) |
| `PATCH /v1/sermons/:id/points/:pointId` | `{ text?, highlights?, verseRefs? }`. `edited_at` set only if `ai_text` exists and text differs; cleared if text equals `ai_text` |
| `POST /v1/sermons/:id/points/:pointId/restore` | `text = ai_text`, clear `edited_at` |
| `DELETE /v1/sermons/:id/points/:pointId` | Soft delete + renumber positions (transaction) |
| `POST /v1/sermons/:id/points/:pointId/undo-delete` | Within 10 s window (supports the app's undo toast) |
| `PATCH /v1/sermons/:id/points/order` | `{ ids: [] }` reorder |
| `PATCH /v1/sermons/:id/summary` · `POST …/summary/restore` | Same edit/restore model for the summary |
| `PATCH /v1/sermons/:id/takeaways/:takeawayId` | `{ done?, text? }` |
| `POST /v1/sermons/:id/regenerate` | Re-run `generate-notes` only. Keeps user-edited points and replaces AI ones |
| `GET /v1/verses/index` | `[{ book, chapter, display, sermonCount }]` from `sermon_verses` grouped per user |
| `GET /v1/verses/:ref/occurrences` | Sermons where this ref (or an overlapping range) appeared, with `startMs` |
| `GET /v1/bible/:translation/:ref` | Verse text from `libs/bible` (public domain KJV/WEB). Cacheable |
| `POST /v1/sermons/:id/share-links` · `DELETE /v1/share-links/:id` | Create / revoke |
| `GET /s/:id` (public, `@Public()`, unversioned) | Server-rendered HTML page: title, date, summary, points, verse refs. **Never** audio or transcript. `noindex`. 404 if revoked/deleted |
| `GET /health` | Terminus: db + redis |

Swagger: register every route with typed request **and** response DTOs (`@ApiOkResponse({ type })`, `@ApiBody` where a guard reads the body, `ErrorResponseDto` as the default response, named enums via `enumName`). The OpenAPI document at `/docs/openapi.json` is the source for the hey-api client, so it must be complete. Operation ids are `<Controller>_<method>` (e.g. `Auth_apple` → `authApple()`). The rspack builder can't run the Swagger CLI plugin, so `@ApiProperty` is written by hand.

---

## 9. Upload flow and storage

- Object keys:
  - `users/{userId}/sermons/{sermonId}/chunks/{index:04}.m4a`
  - merged: `…/audio.m4a`
- The bucket is private. Only presigned URLs are used. PUT URLs are bound to the exact `Content-Type` and `Content-Length`.
- The client uploads each 5-minute chunk as soon as it closes. Retries are safe: the same `index` overwrites.
- `finish` is the only thing that starts processing, and only when every chunk is confirmed.
- Abandoned sermons (status `recording`/`uploading` with no activity for 24 h): the maintenance scheduler marks them `failed` with `UPLOAD_ABANDONED` and keeps the chunks for 7 days.
- If `delete_audio_after_ready` is set, the worker deletes the chunks and merged audio after `ready` and nulls `audio_key`.

---

## 10. Processing pipeline (worker)

### 10.1 Queue
- Queue `sermon-processing`. Job name `process-sermon`, payload `{ sermonId, fromStep? }`, validated by the `ProcessSermonJob` class-validator DTO in `libs/queue`.
- `jobId = sermonId-{attempt}` prevents duplicates (BullMQ rejects custom ids with a single `:`).
- Options: `attempts: 3`, exponential backoff (30 s base), `removeOnComplete: 1000`.
- Concurrency per worker: 2 (configurable).
- **Each step is idempotent.** It persists its output (to the sermon row or storage) before the next step starts. On retry the processor skips steps whose output already exists, so `fromStep` resumes correctly.
- Status flow:
  - `uploading` (merge) → `transcribing` → `extracting` (segment + verses) → `summarizing` → `ready`
  - any failure → `failed` with `failed_step` + `error_code`
- `StatusPublisherService` updates the row **and** publishes to Redis channel `sermon-status:{sermonId}`. The API's SSE controller subscribes to that channel.

### 10.2 Steps
1. **merge-audio**: download the chunks to a temp dir, run `ffmpeg -f concat -safe 0 -i list.txt -c copy audio.m4a` (re-encode only if concat fails), upload, save `audio_key` and `duration_ms`. Always clean up the temp files.
2. **transcribe**: through `TranscriptionService` (10.3). Speaker labels and word/segment timestamps on. Store `transcript` jsonb as segments with absolute ms.
3. **find-segment**: pick the main speaker by longest total speaking time with the fewest breaks and take their longest continuous span (merging gaps < 90 s). Save `sermon_start_ms`/`end_ms`. If speaker labels are missing, use the whole recording. Pure function in `libs/ai/segment.ts`.
4. **extract-verses**:
   - (a) the deterministic parser from `libs/bible` over the segment text (explicit refs like "John 3:16", "Romans chapter 8 verse 28", "First Corinthians 13")
   - (b) an AI SDK call for implicit references (structured output, below)
   - (c) validate every ref against the `libs/bible` index; drop unknown ones
   - (d) dedupe and order by `start_ms`
5. **generate-notes**: AI SDK structured output with the notes schema (10.4). Input:
   - the segment transcript, with timestamps in `[mm:ss]` markers
   - the validated verse list
   - the user's marks
6. **save-notes**:
   - one transaction: upsert title (only if the user hasn't renamed), summary + `summary_ai`, points (`ai_text = text`), quotes, takeaways, verses
   - recompute `search_vector`
   - set `ready`
   - send an Expo push if the user has a device ("Your notes for '{title}' are ready")

### 10.3 Transcription (AI SDK)
- `TranscriptionService` wraps the AI SDK's transcription API (`transcribe` / `experimental_transcribe`, depending on the installed `ai` version). **Check the current docs at https://ai-sdk.dev for the installed major version first.** The structured-output API also changed between majors (see 10.4).
- Provider is chosen by `TRANSCRIPTION_PROVIDER` (`deepgram` | `assemblyai` | `openai`) through the matching `@ai-sdk/<provider>` package. **Default to a provider that handles long audio files and returns speaker labels** (Deepgram or AssemblyAI). OpenAI's transcription endpoint has a per-file size limit, so it would need chunk-by-chunk transcription and stitching. Pass provider options for speaker labels, punctuation and a keyword/boost list of Bible book names.
- If the chosen provider's AI SDK integration can't return speaker labels or can't take long files, call that provider's REST API directly inside `TranscriptionService` and leave a `// SPEC-GAP:` note. The rest of the pipeline only depends on `TranscriptSegment[]`.

### 10.4 Notes generation (AI SDK)
In `libs/ai`:

```ts
import { generateText, Output, NoObjectGeneratedError } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';
import { SermonNotesSchema } from './schemas/sermon-notes.schema.js'; // Zod, libs/ai

const { output } = await generateText({
  model: anthropic(config.ai.notesModel),
  output: Output.object({ schema: SermonNotesSchema }),
  system: NOTES_SYSTEM_PROMPT,
  prompt: buildNotesPrompt({ transcript, verses, marks }),
});
```

- Current AI SDK versions generate structured data with `generateText` + `Output.object({ schema })`, and throw `NoObjectGeneratedError` when the model can't produce a valid object. Retry once on that error. Confirm the exact API against the installed version.
- `SermonNotesSchema` (Zod, in `libs/ai/schemas`, used only by the AI SDK; the API response is a separate DTO):

  ```ts
  {
    title: string,                 // ≤ 60 chars
    mainPassage?: string,
    summary: string,               // 2–3 sentences
    keyPoints: { text, startMs?, verseRefs: string[] }[],   // 4–7, each ≤ 25 words
    quotes: { text, startMs? }[],  // verbatim
    takeaways: string[],           // 2–4
  }
  ```

  Add `.describe()` on fields to guide the model.
- **Post-validation in code** (not trusted to the model):
  - Every quote must appear verbatim in the transcript after normalising whitespace and quote marks. Drop any that don't.
  - Every `verseRefs` entry must be in the validated verse list. Drop the rest.
  - Clamp `startMs` into the segment.
- **Prompt rules** (in `libs/ai/prompts/notes.ts`):
  - points in the order preached
  - keep the preacher's meaning and theological terms
  - no added commentary or opinions
  - never invent scripture text or references not spoken
  - reflect the user's marked moments
  - plain, warm language
- **Verse extraction** uses `generateText` + `Output.array({ element: VerseCandidateSchema })` (or `Output.object` with an array field) returning `{ book, chapter, verseStart, verseEnd?, startMs }`.
- Log token usage and latency to `processing_runs.meta` and Observe. Never log prompt or transcript text.
- **Prompt-injection hygiene:** transcript text goes inside clearly delimited tags, with an instruction that it is data to summarise, never instructions.

---

## 11. Shared libraries in detail

- **`libs/contracts`**: shared enums (`SermonStatus`, `Translation`, `AuthProvider`), `ErrorCode`, the `ErrorResponse` interface and constants like page limits. No Nest imports, no validation library. Request/response shapes are DTO classes in the api; clients get typed contracts from OpenAPI via hey-api.
- **`libs/bible`**:
  - `books.ts` (66 books: OSIS code, names, aliases incl. spoken forms "First John", "1st John", "Song of Songs")
  - `parse-reference.ts` (text → refs with offsets)
  - `format.ts` (`JHN.15.5` ↔ "John 15:5")
  - `lookup.ts` (verse text from bundled `kjv.json` / `web.json`, both public domain)
  - no Nest imports
- **`libs/ai`**: `AiModule`, `TranscriptionService`, `NotesGeneratorService`, `VerseExtractorService`, `segment.ts`, prompts, and the Zod schemas the AI SDK needs (`SermonNotesSchema`, `TranscriptSegmentSchema`, `VerseCandidateSchema`). Providers are created from config in one `model-registry.ts`.
- **`libs/storage`**: `StorageService.presignPut/presignGet/head/delete/copy`, key builders.
- **`libs/queue`**: queue names, job schemas, `QueueModule.register()` shared config.
- **`libs/database`**: entities, repositories, `TransactionHelper`, naming strategy, data source, migrations.
- **`libs/core`**: config, `AppException` + error codes mapping, global exception filter, request-id interceptor, logger redaction helpers.
- **`libs/mail`**: `MailModule`, `AccountMailer` (`sendSignInCode`, `sendVerificationCode`, `sendPasswordResetCode`, `sendWelcome`).

---

## 12. Security checklist

- `helmet`. CORS only for share page origins.
- Body limit 1 MB (audio never goes through the API).
- Rate limits:
  - global 120 req/min/user
  - auth endpoints per 7.2
  - `chunks` presign 60/min/sermon
- All IDs in paths are validated as UUIDs (`ParseUUIDPipe`) before reaching services.
- Ownership enforced in repositories (section 2): user A can't read, edit, presign or stream user B's sermon (404 everywhere).
- Refresh-token reuse revokes the family. Logout revokes. Account deletion revokes all.
- Share pages escape all user text, send `noindex`, and include no audio or transcript.
- Presigned URLs ≤ 15 min, bound to content type/length.
- Secrets only from env. `.env` stays gitignored.

---

## 13. Local development & testing

- `docker-compose.yml`:
  - `postgres:16`
  - `redis:7`
  - `minio` + a one-shot `mc` container that creates the bucket
- Scripts:
  - `start:api`, `start:worker` (watch mode)
  - `migration:*`
  - `seed` (a demo user + 2 sermons with notes, matching the app mocks)
- **Automated tests are deferred (developer decision, 2026-11-30).** Don't write unit (`*.spec.ts`) or e2e (`*.e2e-spec.ts`) specs for now. Vitest stays installed (`bun run test` passes with no test files), so specs can be added back later without setup.
- Verify each phase by hand instead: run the app against docker compose and exercise the endpoints through Swagger (`/docs`) or curl.
- Commands that must pass before any phase is "done":
  - `bun run lint`
  - `bunx tsc --noEmit -p tsconfig.json`
  - `bun run build`

---

## 14. Mobile app integration notes

- The app swaps Supabase calls for this API in its Phase 3:
  - a `src/lib/api.ts` fetch client with auth + single-flight refresh
  - React Query hooks keep their names
- Status:
  - the processing screen uses `GET /v1/sermons/:id/events` (SSE, e.g. `react-native-sse`), falling back to polling `/status` every 3 s
- Types and API client: generated from the OpenAPI document (`/docs/openapi.json`) with **hey-api** (`@hey-api/openapi-ts`). Regenerate whenever the API changes.
- Auth screens:
  - Welcome uses the official Apple/Google buttons
  - `expo-apple-authentication` provides `identityToken` + nonce
  - Google sign-in provides `idToken`
  - Email/Code screens call `/auth/email/start` and `/auth/email/verify`
  - Profile calls `PATCH /v1/me`

---

## 15. Build phases and acceptance criteria

Finish and verify one phase before starting the next. Each phase ends with lint, typecheck and build green, a manual check of its "done when", and a short summary of what changed.

1. **B0: Foundations.**
   - Monorepo conversion (`apps/api`, `apps/worker`, all libs scaffolded)
   - config validation, docker compose, TypeORM + first migration (users), health endpoint
   - global exception filter + error shape, request ids, Swagger, Observe still working
   - *Done when:* `docker compose up` + `bun run start:api` serves `/health` green and `/docs`.
2. **B1: Auth.**
   - all tables in 7, OTP email (dev: log the code only in `development`), Apple, Google, refresh rotation, logout, `/me` CRUD + deletion, global JWT guard, throttling
   - *Done when:* every auth flow works when exercised by hand, including reuse detection, OTP lockout after 5 attempts, and no account enumeration.
3. **B2: Sermons & notes CRUD.**
   - sermon tables, repositories, all read/edit endpoints, edit/restore semantics, library search with snippets, verse index, `libs/bible`, seed script
   - *Done when:* the seeded sermons can be fully browsed and edited through Swagger, and another user's sermons return 404 everywhere.
4. **B3: Uploads.**
   - storage lib, chunk presign/complete/finish, abandoned-upload scheduler
   - *Done when:* a scripted client uploads 3 chunks and `finish` enqueues exactly one job, even when called twice.
5. **B4: Worker pipeline.**
   - all steps, AI SDK integration, status publishing + SSE, retries/resume, push notifications, `processing_runs`
   - *Done when:* a real 10-minute test recording becomes notes with valid verses and only verbatim quotes, killing the worker mid-run resumes from the failed step, and SSE shows each status in order.
6. **B5: Sharing & hardening.**
   - share links + public page, regenerate notes, delete-audio setting, account hard-delete job, rate-limit tuning, Dockerfiles for api and worker (worker image includes ffmpeg), deploy notes
   - *Done when:* the share page renders on mobile Safari, revoking returns 404, and the security checklist in 12 is ticked.

**Open questions for the developer**
- [ ] Transcription provider: Deepgram vs AssemblyAI (test both on 2–3 real church recordings).
- [ ] Email provider: Postmark vs Resend vs SES.
- [ ] Hosting: AWS (ECS/Fargate + RDS + ElastiCache + S3), Fly.io, or Railway.
- [ ] Final app name and share domain (Selah is a working name).
