# B2: Sermons & Notes CRUD Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Users can browse, search and edit their sermons and notes (points, summary, takeaways), see their verse index, and read verse text, all scoped to the signed-in user.

**Architecture:** New sermon tables + one `SermonsRepository` in `libs/database`; a framework-free `libs/bible` (book table, OSIS ref parsing/formatting, bundled KJV/WEB text); two API modules, `sermons` (sermons, points, takeaways, summary) and `verses` (verse index, occurrences, Bible text). A seed script loads the two sermons shown in the app's screen designs.

**Tech Stack:** NestJS 12 (ESM), TypeORM + PostgreSQL 16 (tsvector/GIN), class-validator DTOs + `@nestjs/swagger`, `@nestjs-cls/transactional`, bun.

**Spec:** `docs/SPEC.md` (sections 2, 6, 8, 11, 12, 13, 15 → B2). Mobile spec (point `highlights` shape, Library filters) and screen designs (seed content) are linked from its header.

## Global Constraints

- One exported item per file, `<kebab-name>.<kind>.ts`, grouped in kind folders; `index.ts` barrels in libs (AGENTS.md).
- Injected deps named by role: `sermonRepo`, `sermonsService` (AGENTS.md).
- Controllers → services → repositories; controllers never touch TypeORM; services only use `txHost.withTransaction` for transactions (SPEC 2).
- Every query is scoped to the current user; another user's resource returns **404**, never 403 (SPEC 2, 12).
- Path ids validated with `ParseUUIDPipe` (SPEC 12).
- Every DTO property carries `@ApiProperty`; every route declares its response type (SPEC 8).
- Pagination is cursor-based `?cursor=&limit=` (max 50) returning `{ items, nextCursor }` (SPEC 8).
- `libs/bible` and `libs/contracts` import nothing from Nest (SPEC 4).
- Minimal comments: only `// SPEC-GAP:` notes where the spec is silent.
- No automated tests (SPEC 13, developer decision 2026-11-30). Each task ends with `bun run typecheck`, `bun run lint`, and the hand check named in the task. `bun run build` at the end.
- Don't commit unless the developer asks.

## Review Focus

1. **Another user's ids:** every sermon/point/takeaway/verse route with a valid UUID owned by someone else → 404 (Task 5, 6, 7 hand checks use a second user).
2. **Edited flag round-trip:** edit a point's text back to exactly its `aiText` → `editedAt` becomes null; a user-added point never gets `editedAt` (Task 6).
3. **Highlights after a text edit:** ranges past the new text's end are dropped, never returned out of bounds (Task 6).
4. **Deleted sermon leaks:** a soft-deleted sermon disappears from the library, detail, verse index and occurrences (Task 5, 7).
5. **Ref input junk:** `/bible/KJV/JHN.999.1`, `/bible/KJV/XYZ.1.1`, `/verses/nonsense/occurrences` → 404 / 400, never 500 (Task 7).

---

### Task 1: `libs/bible` — books, refs, text

**Files:**
- Create: `libs/bible/src/constants/books.constant.ts` (66 books, canonical order)
- Create: `libs/bible/src/constants/bible-data-urls.constant.ts`
- Create: `libs/bible/src/types/bible-book.type.ts`, `types/verse-ref.type.ts`, `types/bible-verse.type.ts`, `types/bible-translation.type.ts`
- Create: `libs/bible/src/utils/find-book.util.ts`, `utils/parse-osis-ref.util.ts`, `utils/format-osis-ref.util.ts`, `utils/format-ref-display.util.ts`, `utils/refs-overlap.util.ts`, `utils/lookup-passage.util.ts`, `utils/compare-books.util.ts`
- Create: `libs/bible/src/data/kjv.json`, `libs/bible/src/data/web.json`
- Modify: `libs/bible/src/index.ts` (barrel)

**Interfaces (Produces):**
- `BibleBook = { osis: string; name: string; refName: string; chapters: number; aliases: string[] }` (`refName` is "Psalm" for PSA, else `name`)
- `VerseRef = { book: string; startChapter: number; startVerse: number | null; endChapter: number; endVerse: number | null }` (`null` verse = whole chapter)
- `BibleVerse = { chapter: number; verse: number; text: string }`; `BibleTranslation = 'KJV' | 'WEB'`
- `findBook(code: string): BibleBook | undefined` (OSIS code, case-insensitive)
- `parseOsisRef(ref: string): VerseRef | null` accepts `JHN.15`, `JHN.15.5`, `JHN.15.5-JHN.15.7`, `JHN.15.5-7`, `JHN.14-JHN.15`; null for unknown book, chapter ≤ 0 or > book.chapters, reversed range, cross-book range
- `formatOsisRef(ref: VerseRef): string` → canonical (`GAL.5.22-GAL.5.23`, `JHN.15`)
- `formatRefDisplay(ref: VerseRef): string` → `John 15:5`, `Galatians 5:22–23`, `John 14:31–15:2`, `Psalm 23`, `1 Corinthians 13` (en dash)
- `refsOverlap(a: VerseRef, b: VerseRef): boolean`
- `compareBooks(a: string, b: string): number` (canonical order)
- `lookupPassage(translation: BibleTranslation, ref: VerseRef): Promise<BibleVerse[] | null>` (null when any verse is out of range; data loaded lazily once per translation)

Out of scope here: the spoken-text parser (`parse-reference.ts`, "Romans chapter 8 verse 28" → refs with offsets). Only B4's extract-verses step uses it, so it lands with B4; the book `aliases` it needs are written now.

Data format: `{ "<OSIS>": string[][] }` (chapter index → verse index → text). Files are referenced with `new URL('../data/<t>.json', import.meta.url)` so rspack emits them beside the bundle (same pattern as mail views).

- [ ] **Step 1:** Write `books.constant.ts`; codes are OSIS (`GEN`…`REV`, `1SA`, `SNG`, `PHP`, `JAS`, `1JN`).
- [ ] **Step 2:** Convert sources to `data/kjv.json` / `data/web.json` with a one-off script in the scratchpad (not committed). KJV: scrollmapper `formats/json/KJV.json` (strip `[`/`]` italics markers). WEB: TehShrike/world-english-bible `json/<book>.json` (concatenate `* text` entries per chapter/verse, collapse whitespace). Check both have 66 books and chapter counts match `BOOKS`.
- [ ] **Step 3:** Write the types and utils above, and the barrel.
- [ ] **Step 4:** Hand check with a throwaway script: `parseOsisRef('GAL.5.22-GAL.5.23')` → display `Galatians 5:22–23`; `lookupPassage('KJV', JHN.15.5)` text starts `I am the vine, ye are the branches`; `parseOsisRef('JHN.22.1')` → null.
- [ ] **Step 5:** `bun run typecheck && bun run lint`.

### Task 2: Sermon entities + migration

**Files:**
- Create: `libs/database/src/entities/sermon.entity.ts`, `sermon-point.entity.ts`, `sermon-verse.entity.ts`, `sermon-quote.entity.ts`, `sermon-takeaway.entity.ts`, `sermon-mark.entity.ts`
- Create: `libs/database/src/types/highlight-range.type.ts` (`{ start: number; end: number }`), `types/transcript-segment.type.ts` (`{ startMs; endMs; speaker: string | null; text }`)
- Create: `libs/database/src/migrations/<ts>-SermonTables.ts` (generated, then edited)
- Modify: `entities/index.ts`, `constants/entities.constant.ts`, `migrations/index.ts`, `src/index.ts`

All entities extend `BaseEntity`. Columns exactly as SPEC 6.2. Specifics:
- `sermons.status`: Postgres enum `sermon_status` (`enumName`), default `recording`.
- `sermons.transcript` and `search_vector`: `select: false`.
- `search_vector` GIN index `sermons_search_vector_idx` declared with `@Index(..., { synchronize: false })`, created by hand in the migration (`USING GIN`).
- Index `sermons_user_recorded_at_idx (user_id, recorded_at DESC)`; `sermon_verses_user_book_chapter_idx (user_id, book, chapter)`; child tables index `sermon_id`.
- Children: `sermon_id → sermons ON DELETE CASCADE`; every table's `user_id → users ON DELETE CASCADE`.

- [ ] **Step 1:** Write the entities and register them in `ENTITIES`.
- [ ] **Step 2:** `bun run migration:generate libs/database/src/migrations/SermonTables`; add the GIN index + `DESC` index by hand; register in `MIGRATIONS`.
- [ ] **Step 3:** `bun run migration:run`, then `typeorm schema:log` prints "Your schema is up to date".
- [ ] **Step 4:** `bun run migration:revert` then `migration:run` again (down works).
- [ ] **Step 5:** `bun run typecheck && bun run lint`.

### Task 3: `SermonsRepository`

**Files:**
- Create: `libs/database/src/repositories/sermons.repository.ts`
- Create: `libs/database/src/constants/sermon-search-vector-sql.constant.ts` (the `UPDATE … SET search_vector = …` SQL, shared with the seed)
- Create types in `libs/database/src/types/`: `library-query.type.ts`, `library-row.type.ts`, `library-cursor.type.ts`, `sermon-with-notes.type.ts`, `sermon-details-patch.type.ts`, `new-sermon-point.type.ts`, `sermon-point-patch.type.ts`, `sermon-takeaway-patch.type.ts`, `verse-index-row.type.ts`, `verse-occurrence-row.type.ts`
- Modify: `constants/repositories.constant.ts`, `src/index.ts`

**Interfaces (Produces)** — every method takes `userId` first and filters on it (child rows on their own `user_id` and a live parent sermon):
- `listForLibrary(userId, q: LibraryQuery): Promise<LibraryRow[]>` — `LibraryQuery = { search: string | null; highlightsOnly: boolean; cursor: LibraryCursor | null; limit: number }`, `LibraryCursor = { recordedAt: Date; id: string }`; returns `limit + 1` rows max ordered `recorded_at DESC, id DESC`; `LibraryRow = { sermon: SermonEntity; pointCount: number; verseCount: number; hasHighlights: boolean; snippet: string | null }`
- `findOwnedWithNotes(userId, sermonId): Promise<SermonWithNotes | null>` — `{ sermon, points, verses, quotes, takeaways, marks }`, live points by `position`, verses by `position`, takeaways by `position`, marks by `at_ms`
- `findOwnedById(userId, sermonId): Promise<SermonEntity | null>`
- `findTranscript(userId, sermonId): Promise<Pick<SermonEntity, 'transcript' | 'sermonStartMs' | 'sermonEndMs'> | null>`
- `updateDetails(userId, sermonId, patch: SermonDetailsPatch): Promise<void>`; `updateSummary(userId, sermonId, summary: string | null): Promise<void>`
- `softDelete(userId, sermonId): Promise<boolean>`
- `refreshSearchVector(userId, sermonId): Promise<void>`
- Points: `findPoint(userId, sermonId, pointId, withDeleted = false)`, `listLivePoints(userId, sermonId)`, `createPoint(userId, sermonId, point: NewSermonPoint)` (position = live count + 1), `updatePoint(userId, pointId, patch: SermonPointPatch)`, `softDeletePoint(userId, sermonId, pointId)` (then renumbers live points 1..n), `undeletePoint(userId, sermonId, point)` (shifts live positions ≥ its old position by +1, clears `deleted_at`), `setPointPositions(userId, sermonId, ids: string[])`
- Takeaways: `findTakeaway(userId, sermonId, takeawayId)`, `updateTakeaway(userId, takeawayId, patch)`
- Verses: `verseIndex(userId): Promise<VerseIndexRow[]>` (`{ book, chapter, sermonCount }`, live sermons only), `verseOccurrencesInBook(userId, book): Promise<VerseOccurrenceRow[]>` (`{ sermonId, sermonTitle, recordedAt, ref, display, startMs }`)

Search vector: title (A), summary + live point text + verse displays (B), preacher + series + church (C), transcript segment text (D), all `to_tsvector('english', …)`. Search uses `websearch_to_tsquery('english', :search)`; snippet `ts_headline('english', summary || ' ' || points, query, 'StartSel=<mark>, StopSel=</mark>, MaxFragments=1, MaxWords=24, MinWords=10')`.
`// SPEC-GAP:` "highlights" filter = a live point with a non-empty `highlights` array (the Library star in the designs).

- [ ] **Step 1:** Write the types, SQL constant and repository; register it in `REPOSITORIES`.
- [ ] **Step 2:** `bun run typecheck && bun run lint`.

### Task 4: Seed script

**Files:**
- Create: `libs/database/src/seeds/seed.ts`; Modify: `package.json` (`"seed": "bun --env-file=.env libs/database/src/seeds/seed.ts"`)

Demo user `demo@selah.app` (email verified, display name "Demo"). Idempotent: upserts the user, hard-deletes the demo user's sermons, inserts two `ready` sermons, refreshes their search vectors, in one transaction on the CLI `DataSource`.
1. "Abide in the Vine", 2026-11-29, John 15:1–11, 42 min (2 530 000 ms), summary + 5 points exactly as the Notes design; point 2 edited (text ≠ aiText, `editedAt` set); point 3 highlight `{start:0,end:34}` ("Fruit comes from staying connected,"); verses `JHN.15.5` at 18:32 and `GAL.5.22-GAL.5.23` at 27:05 and `JHN.15.1-JHN.15.11` at 2:10; quote "Branches don't strain to grow grapes. They just stay attached." at 21:08, `marked_by_user = true` with a mark at 21:08; takeaways from the design (first done); a short transcript containing the quote verbatim.
2. "Grace for the Weary", 2026-11-22, Matthew 11, 4 points, `MAT.11.28-MAT.11.30`, two takeaways, no highlights.

- [ ] **Step 1:** Write the script and the package script.
- [ ] **Step 2:** `bun run seed` twice; `psql` count of the demo user's sermons is 2 both times.

### Task 5: Sermons API (library, detail, transcript, edit, delete, summary)

**Files:** under `apps/api/src/modules/sermons/`
- `sermons.module.ts`; `controllers/sermons.controller.ts`; `services/sermons.service.ts`
- `dto/library/library-query.dto.ts` (`query?` 1–200 chars, `filter?: 'highlights'`, `cursor?`, `limit?` 1–50 default 20), `library-item.dto.ts`, `library-page.dto.ts`
- `dto/sermon/sermon.dto.ts`, `update-sermon.dto.ts` (`title?`, `preacher?`, `church?`, `series?` nullable strings ≤ 120 (title ≤ 120); `sermonStartMs?`, `sermonEndMs?` ints ≥ 0, nullable), `transcript.dto.ts`, `transcript-segment.dto.ts`, `summary.dto.ts`, `update-summary.dto.ts` (`summary` 1–2000)
- `dto/notes/point.dto.ts`, `highlight-range.dto.ts`, `verse-ref.dto.ts`, `quote.dto.ts`, `takeaway.dto.ts`, `mark.dto.ts`, `dto/index.ts`
- `mappers/sermon.mapper.ts`, `point.mapper.ts`, `library-item.mapper.ts`, `takeaway.mapper.ts`
- `utils/encode-library-cursor.util.ts`, `utils/decode-library-cursor.util.ts` (base64url of `<ISO>|<uuid>`; bad cursor → 400 `VALIDATION_FAILED`)
- Modify: `apps/api/src/app.module.ts`

Routes (`@Controller('sermons')`, Bearer): `GET /` → `LibraryPageDto`; `GET /:id` → `SermonDto`; `GET /:id/transcript` → `TranscriptDto`; `PATCH /:id` → `SermonDto`; `DELETE /:id` → 204; `PATCH /:id/summary` → `SummaryDto`; `POST /:id/summary/restore` → `SummaryDto` (no `summaryAi` → 409 `CONFLICT`).
Rules: `summaryEdited = summaryAi !== null && summary !== summaryAi`; bounds: resulting `sermonStartMs < sermonEndMs` when both set, and ≤ `durationMs` when known, else 400; title/summary/details edits refresh the search vector in the same transaction. `// SPEC-GAP:` storage cleanup on delete arrives with B3 storage.

- [ ] **Step 1:** Write DTOs, mappers, cursor utils, service, controller, module; import the module in `AppModule`.
- [ ] **Step 2:** `bun run typecheck && bun run lint`.
- [ ] **Step 3:** Hand check against the seed with a demo-user token: library lists 2 newest first; `limit=1` → `nextCursor` then second page; `query=vine` → 1 item with `<mark>` snippet; `filter=highlights` → only "Abide in the Vine"; detail has 5 points, point 2 `editedAt` set; PATCH title → library search finds new title; summary edit → `summaryEdited: true`, restore → false; a second user's token → 404 on detail; DELETE → gone from library.

### Task 6: Points & takeaways API

**Files:** under `apps/api/src/modules/sermons/`
- `controllers/points.controller.ts`, `controllers/takeaways.controller.ts`; `services/points.service.ts`, `services/takeaways.service.ts`
- `dto/points/create-point.dto.ts` (`text` 1–1000, `highlights?`, `verseRefs?` ≤ 20, `startMs?`), `update-point.dto.ts` (`text?`, `highlights?`, `verseRefs?`), `reorder-points.dto.ts` (`ids: uuid[]`, 1–100), `dto/notes/update-takeaway.dto.ts` (`done?`, `text?` 1–500)
- `utils/point-edited-at.util.ts`: `pointEditedAt(aiText: string | null, text: string, now: Date): Date | null` (null when `aiText` null or equal)
- `utils/fit-highlights.util.ts`: `fitHighlights(ranges: HighlightRange[], textLength: number): HighlightRange[]` (drops ranges with `end > textLength`)
- `constants/undo-delete-window-ms.constant.ts` = `10_000`

Routes under `sermons/:id/points` (declare `order` before `:pointId`): `POST /` → `PointDto` 201; `PATCH /order` → `PointDto[]`; `PATCH /:pointId` → `PointDto`; `POST /:pointId/restore` → `PointDto` (no `aiText` → 409); `DELETE /:pointId` → 204; `POST /:pointId/undo-delete` → `PointDto` (not deleted, or deleted > 10 s ago → 409). `PATCH sermons/:id/takeaways/:takeawayId` → `TakeawayDto`.
Rules: sent `highlights` must satisfy `0 ≤ start < end ≤ text.length` (400 otherwise); sent `verseRefs` must parse with `parseOsisRef` and are stored canonical (400 otherwise); reorder `ids` must be exactly the live point ids (400 otherwise); every point write refreshes the search vector in the same transaction.

- [ ] **Step 1:** Write utils, DTOs, services, controllers; register in `SermonsModule`.
- [ ] **Step 2:** `bun run typecheck && bun run lint`.
- [ ] **Step 3:** Hand check: edit point 1 text → `editedAt` set; set it back to `aiText` → null; restore point 2 → text = aiText, `editedAt` null; add a point → position 6, `aiText` null; edit its text → `editedAt` stays null; shorten point 3's text to 10 chars → highlight dropped; delete point 2 → remaining positions 1..5; undo within 10 s → back at 2; undo after 10 s → 409; reorder with a missing id → 400; takeaway `done: true` round-trips; second user → 404.

### Task 7: Verses & Bible API

**Files:** under `apps/api/src/modules/verses/`
- `verses.module.ts`; `controllers/verses.controller.ts`, `controllers/bible.controller.ts`; `services/verses.service.ts`
- `dto/verse-index-entry.dto.ts`, `dto/verse-occurrence.dto.ts`, `dto/passage.dto.ts`, `dto/passage-verse.dto.ts`, `dto/index.ts`
- Modify: `apps/api/src/app.module.ts`

Routes: `GET /verses/index` → `VerseIndexEntryDto[]` (`{ book, chapter, display, sermonCount }`, canonical book order then chapter); `GET /verses/:ref/occurrences` → `VerseOccurrenceDto[]` (unparseable ref → 400; overlap via `refsOverlap`, newest first); `GET /bible/:translation/:ref` → `PassageDto` (`{ translation, ref, display, verses }`, `translation` via `ParseEnumPipe(Translation)`, unknown/out-of-range ref → 404, `Cache-Control: private, max-age=86400`).

- [ ] **Step 1:** Write DTOs, service, controllers, module; import in `AppModule`.
- [ ] **Step 2:** `bun run typecheck && bun run lint`.
- [ ] **Step 3:** Hand check: index → `John 15` (2 refs, 1 sermon), `Galatians 5`, `Matthew 11`; `JHN.15.5/occurrences` → both John 15 rows' sermon (the 15:1–11 range overlaps); `GAL.5.23/occurrences` → Abide; `/bible/WEB/JHN.15.5` text starts `I am the vine. You are the branches.`; `/bible/KJV/JHN.99.1` → 404; `/verses/nonsense/occurrences` → 400.

### Task 8: Phase gate

- [ ] **Step 1:** `bun run lint`, `bun run typecheck`, `bun run build` all green; the built worker/api boot.
- [ ] **Step 2:** `/docs/openapi.json` contains every new route with request and response schemas.
- [ ] **Step 3:** SPEC 15 B2 "done when": seeded sermons fully browsable/editable through the API; another user's sermons → 404 everywhere.
