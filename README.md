# VideoAI Finder

An app that automatically finds official YouTube trailers/reviews for a product catalog, verifies the match using an AI model, and allows manual confirmation when the AI isn't confident enough.

## Tech stack

- **Next.js 16** (App Router) + TypeScript
- **tRPC** — type-safe API between client and server
- **Prisma 7** (driver adapter `@prisma/adapter-mariadb`) + **MySQL**
- **Tailwind CSS 4**
- **@tanstack/react-query** — client-side caching and state
- **Zod** — input validation and AI response validation
- **Vitest** — unit tests
- **react-toastify** — success/error notifications in the UI

## 1. Prerequisites

- Node.js 20+
- Docker (for the local MySQL database)

## 2. `.env` setup

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Required variables:

| Variable | Description |
|---|---|
| `DATABASE_URL` | MySQL connection string. Default value matches `docker-compose.yml`. |
| `YOUTUBE_API_KEY` | YouTube Data API v3 key (see below for how to get one). |
| `AI_API_KEY` | RapidAPI key for DeepSeek V3 (see below). |
| `SEARCH_CACHE_TTL_HOURS` | How many hours to remember a product's last check before allowing a new search (default `6`). |
| `YOUTUBE_RATE_LIMIT_PER_MIN` | YouTube search limit per minute, application-wide (default `10`). |
| `AI_ACCEPT_THRESHOLD` | Minimum confidence (0-100) at which an AI verdict is considered a valid match (default `75`). |

### How to get `YOUTUBE_API_KEY`

1. Go to [Google Cloud Console](https://console.cloud.google.com).
2. Create a new project (or use an existing one).
3. Under **APIs & Services → Library**, search for "YouTube Data API v3" and click **Enable**.
4. Under **APIs & Services → Credentials**, click **Create Credentials → API key**.
5. (Recommended) Restrict the key to YouTube Data API v3 only.

**Quota:** 10,000 units/day, one search (`search.list`) costs 100 units → roughly 100 searches/day. Don't bulk-run searches without accounting for this.

### How to get `AI_API_KEY` (DeepSeek V3 via RapidAPI)

1. Create an account on [RapidAPI](https://rapidapi.com).
2. Search for "DeepSeek V3" among the available APIs.
3. Subscribe to a plan (there's usually a free plan with a request limit).
4. Your personal key (`X-RapidAPI-Key`) is shown directly on the API's page, in the code examples section.

## 3. Database

Start MySQL in Docker:

```bash
docker compose up -d mysql
```

Apply migrations:

```bash
npx prisma migrate dev
```

Import the product catalog from `data/products.xlsx`:

```bash
npx prisma db seed
```

The seed is idempotent — it runs `deleteMany` on `VideoCandidate` and `Product` before re-importing, so it can be run at any time without creating duplicates.

## 4. Running the app

```bash
npm install
npm run dev
```

The app starts at [http://localhost:3000](http://localhost:3000).

## 5. Tests

```bash
npm run test
```

Tests currently covered:
- `buildSearchQuery` — building the YouTube search query
- `resolveMatch` — match/reject decision logic based on the accuracy threshold (including the 74/75 boundary cases)
- `AiVerdictSchema` — validation of the JSON response returned by the AI (valid, accuracy outside 0-100, missing field)

## 6. Architecture

```
app/                       — Next.js pages (App Router)
components/                — React components (UI + presentation logic)
hooks/                     — React Query hooks for tRPC
lib/
  trpc/
    routers/               — tRPC routers (Zod validation + delegation to services only, no logic)
    services/               — business logic (ProductService)
  youtube/
    query-builder.ts       — builds the search query
    youtube-client.ts      — YouTube Data API call (timeout, retry)
    rate-limiter.ts        — in-memory token bucket limiting YouTube requests
  ai/
    ai-client.ts           — call to DeepSeek via RapidAPI
    ai-verifier.ts         — builds the prompt, validates the response (Zod), retries on invalid JSON
    resolve-match.ts       — final match/reject decision
prisma/
  schema.prisma            — Product and VideoCandidate models
  seed.ts                  — idempotent import from Excel
```

### Search flow (`searchYoutube`)

1. `lastCheckedAt` is checked — if the product was checked recently (within `SEARCH_CACHE_TTL_HOURS`), the request is rejected without spending any YouTube/AI quota.
2. A token is consumed from the rate limiter (`YOUTUBE_RATE_LIMIT_PER_MIN`).
3. YouTube is searched (top 5 results), with a 10s timeout and one retry on 5xx/network errors (no retry on 4xx errors, e.g. quota exceeded).
4. The 5 candidates are upserted into `VideoCandidate`, without deleting any previous candidates.
5. All 5 candidates + the product are sent to the AI, which returns a strict JSON verdict (validated with Zod, with one retry if the response isn't valid JSON).
6. If `is_match && accuracy >= AI_ACCEPT_THRESHOLD` → the product is marked as found (YouTube link saved). Otherwise → the product stays without a link, but the AI verdict and the 5 candidates remain saved for manual review in the UI ("Review" button → modal → "Accept").

## 7. Decisions and rationale

- **Acceptance threshold 75** — chosen as a reasonable default, but configurable via `.env` so it can be tuned without code changes.
- **6-hour cache TTL** — avoids re-checking the same product too often, protecting the limited YouTube quota (100 searches/day).
- **In-memory rate limiter (token bucket)** — simple to implement, sufficient for a single development/demo process.

## 8. Known limitations

- **The rate limiter and TTL cache are in-memory** — they only work correctly on a single process/instance of the app. If the app ran across multiple instances (e.g. behind a load balancer), each instance would have its own counter and the global limit wouldn't actually be enforced. The correct fix for production would be a shared store (e.g. Redis).
- **YouTube quota** — 100 searches/day with the free key; repeated manual testing can exhaust the quota quickly.
- **No async processing (job queue)** — the YouTube search + AI verification run synchronously within the same request. For larger volumes, a queue (e.g. BullMQ + Redis) and a `PENDING`/`DONE` status with client-side polling would be needed.

## 9. Not implemented

Left out consciously to prioritize the core flow, listed here for transparency:

- **Async job processing / `PENDING` status with polling** — see limitation above; the search runs synchronously today.
- **Unit tests for `YouTubeClient` (retry/timeout) and `ProductService` (persistence with mocks)** — the current test suite covers `query-builder`, `resolveMatch`, and `AiVerdictSchema`, but not the network-retry logic or the DB-write branching directly.
- **Structured logging (pino)**.
- **`/audit` page** — a history view of past searches/verdicts.
- **Dockerized app container** — `docker-compose.yml` only runs MySQL; the app itself runs via `npm run dev` outside Docker.
- **`duration` field on `VideoCandidate`** — was optional in the original spec, not stored.
