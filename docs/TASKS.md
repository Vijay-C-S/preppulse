# PrepPulse v1 task checklist

Each item is scoped to one Codex session under two hours, after its prerequisites are ready. Follow the order within each stage. A1 can run immediately after B1 to put CI in place early. A2–A4 can run alongside deployment once their shared analysis dependencies are ready.

## Build

- [ ] **B1 — Scaffold Next.js** [#2](https://github.com/Vijay-C-S/preppulse/issues/2)

  **Files touched** `package.json`, `package-lock.json`, `tsconfig.json`, `eslint.config.mjs`, `postcss.config.mjs`, `vitest.config.ts`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`

  **Architecture** [Components and request flow](ARCHITECTURE.md#components-and-request-flow)

  **Acceptance criteria**

  - Configure App Router, strict TypeScript, Tailwind, ESLint and Vitest.
  - Starter page runs locally and build, lint, typecheck and a smoke test pass.

- [ ] **B2 — Define analysis contracts** [#3](https://github.com/Vijay-C-S/preppulse/issues/3)

  **Files touched** `src/lib/types.ts`

  **Architecture** [Contracts](ARCHITECTURE.md#contracts)

  **Acceptance criteria**

  - Declare normalized submissions, topics, source results and plan types.
  - Distinguish complete, partial and unavailable results with scoped issues.

- [ ] **B3 — Implement source cache and Codeforces limiter** [#4](https://github.com/Vijay-C-S/preppulse/issues/4)

  **Files touched** `src/lib/sources/cache.ts`, `src/lib/sources/codeforces-limiter.ts`, `tests/sources/`

  **Architecture** [Fetching, caching and failures](ARCHITECTURE.md#fetching-caching-and-failures)

  **Acceptance criteria**

  - Use an in-process Map with documented TTLs and coalesced refreshes.
  - Serialize Codeforces requests with starts at least two seconds apart, including retries. Verify with fake time.

- [ ] **B4 — Fetch Codeforces profiles and history** [#5](https://github.com/Vijay-C-S/preppulse/issues/5)

  **Files touched** `src/lib/sources/codeforces.ts`, `tests/sources/codeforces.test.ts`

  **Architecture** [Fetching, caching and failures](ARCHITECTURE.md#fetching-caching-and-failures)

  **Acceptance criteria**

  - Fetch profile and full history with a single unpaged user.status request per refresh.
  - Preserve all accepted keys and distinguish empty, incomplete and stale histories.
  - Cover ten-second timeout, unknown handle and rate-limit handling with mocked responses.

- [ ] **B5 — Fetch the Codeforces problem catalog** [#6](https://github.com/Vijay-C-S/preppulse/issues/6)

  **Files touched** `src/lib/sources/codeforces.ts`, `tests/sources/codeforces.test.ts`

  **Architecture** [Selecting the daily practice plan](ARCHITECTURE.md#selecting-the-daily-practice-plan)

  **Acceptance criteria**

  - Fetch and cache the standard catalog for 24 hours through the limiter.
  - Retain usable problem identity, ratings and tags, and label stale fallback up to seven days.

- [ ] **B6 — Fetch LeetCode profile activity** [#7](https://github.com/Vijay-C-S/preppulse/issues/7)

  **Files touched** `src/lib/sources/leetcode.ts`, `tests/sources/leetcode.test.ts`

  **Architecture** [Fetching, caching and failures](ARCHITECTURE.md#fetching-caching-and-failures)

  **Acceptance criteria**

  - Fetch and cache skill groups and recent accepted activity with a ten-second timeout.
  - Preserve partial GraphQL results and distinguish explicit unknown handles, hidden data and throttling.

- [ ] **B7 — Enrich recent LeetCode solves with tags** [#8](https://github.com/Vijay-C-S/preppulse/issues/8)

  **Files touched** `src/lib/sources/leetcode.ts`, `tests/sources/leetcode.test.ts`

  **Architecture** [Shared topic taxonomy](ARCHITECTURE.md#shared-topic-taxonomy)

  **Acceptance criteria**

  - Resolve recent slugs to question tags and cache successful lookups for seven days.
  - Keep a solve untagged if lookup fails and retain other usable activity.

- [ ] **B8 — Implement topic taxonomy and aggregation** [#9](https://github.com/Vijay-C-S/preppulse/issues/9)

  **Files touched** `src/lib/core/topics.ts`, `tests/core/topics.test.ts`

  **Architecture** [Shared topic taxonomy](ARCHITECTURE.md#shared-topic-taxonomy)

  **Acceptance criteria**

  - Map both platforms to the documented 14-topic list and deduplicate CF credits by problem and topic.
  - Apply max across LC aliases and keep its recent solves separate from aggregate counts.
  - Test aliases, unknown tags and multi-tag submissions.

- [ ] **B9 — Implement weakness scoring** [#10](https://github.com/Vijay-C-S/preppulse/issues/10)

  **Files touched** `src/lib/core/weakness.ts`, `tests/core/weakness.test.ts`

  **Architecture** [Weakness scoring](ARCHITECTURE.md#weakness-scoring)

  **Acceptance criteria**

  - Implement weighted deficit, recency and CF failure terms from injected time and normalized stats.
  - Renormalize missing signals and test the worked example, null scores and cold starts.

- [ ] **B10 — Implement topic reviews** [#11](https://github.com/Vijay-C-S/preppulse/issues/11)

  **Files touched** `src/lib/core/reviews.ts`, `tests/core/reviews.test.ts`

  **Architecture** [Topic reviews](ARCHITECTURE.md#topic-reviews)

  **Acceptance criteria**

  - Reconstruct UTC review dates with 1, 3, 7 and 14-day intervals.
  - Test same-day acceptance precedence, resets, early solves and the interval cap.

- [ ] **B11 — Select daily practice problems** [#12](https://github.com/Vijay-C-S/preppulse/issues/12)

  **Files touched** `src/lib/core/plan.ts`, `tests/core/plan.test.ts`

  **Architecture** [Selecting the daily practice plan](ARCHITECTURE.md#selecting-the-daily-practice-plan)

  **Acceptance criteria**

  - Require fresh complete accepted keys and filter solved problems before ranking.
  - Apply rating bands, due-topic priority, deterministic ties and the two-per-topic cap.
  - Test duplicates, short and progress-only plans, and emit one reason per pick.

- [ ] **B12 — Compose shared analysis** [#13](https://github.com/Vijay-C-S/preppulse/issues/13)

  **Files touched** `src/lib/analyze.ts`, `tests/analyze.test.ts`

  **Architecture** [Clock and test boundary](ARCHITECTURE.md#clock-and-test-boundary)

  **Acceptance criteria**

  - Compose independent adapters and pure aggregation, scoring, reviews and planning.
  - Accept one caller-provided instant and return source statuses with the plan.
  - Test useful results when either source fails.

- [ ] **B13 — Expose the analysis route** [#14](https://github.com/Vijay-C-S/preppulse/issues/14)

  **Files touched** `src/app/api/analyze/route.ts`, `tests/app/analyze-route.test.ts`

  **Architecture** [Components and request flow](ARCHITECTURE.md#components-and-request-flow)

  **Acceptance criteria**

  - Trim and validate handle input and return HTTP 400 for malformed requests.
  - Call shared analyze with one instant and return typed JSON with per-source status.

- [ ] **B14 — Build the handle form and progress UI** [#15](https://github.com/Vijay-C-S/preppulse/issues/15)

  **Files touched** `src/app/page.tsx`, `src/app/components/`, `src/app/globals.css`

  **Architecture** [Components and request flow](ARCHITECTURE.md#components-and-request-flow)

  **Acceptance criteria**

  - Persist handles in localStorage and submit to the route with a loading state.
  - Display topic progress, partial or unavailable source states and snapshot age.

- [ ] **B15 — Show daily practice recommendations** [#16](https://github.com/Vijay-C-S/preppulse/issues/16)

  **Files touched** `src/app/page.tsx`, `src/app/components/`

  **Architecture** [Selecting the daily practice plan](ARCHITECTURE.md#selecting-the-daily-practice-plan)

  **Acceptance criteria**

  - Show problem links, topics, ratings and one reason per pick.
  - Explain short and progress-only results with the plan's explanation.

## Test

- [ ] **T1 — Check core test coverage** [#17](https://github.com/Vijay-C-S/preppulse/issues/17)

  **Files touched** `vitest.config.ts`, `package.json`, `tests/core/`

  **Architecture** [Clock and test boundary](ARCHITECTURE.md#clock-and-test-boundary)

  **Acceptance criteria**

  - Add a runnable coverage command and inspect the report for every core function.
  - Close gaps for date boundaries, missing data and deterministic ties with fixed fixtures.

- [ ] **T2 — Test full analysis scenarios** [#18](https://github.com/Vijay-C-S/preppulse/issues/18)

  **Files touched** `tests/scenarios/`

  **Architecture** [Components and request flow](ARCHITECTURE.md#components-and-request-flow)

  **Acceptance criteria**

  - Exercise CF-only, LC-only, combined, cold-start and throttled snapshots with mocked upstreams.
  - Verify a stale or incomplete solve history produces progress only and a fresh complete history excludes every solved key.

## Review

- [ ] **R1 — Review pilot behavior and failure handling** [#19](https://github.com/Vijay-C-S/preppulse/issues/19)

  **Files touched** `evidence/EVIDENCE_PACK.md`

  **Architecture** [Fetching, caching and failures](ARCHITECTURE.md#fetching-caching-and-failures)

  **Acceptance criteria**

  - Review the route, cache and limiter against architecture and verify UI feedback for an unavailable source.
  - Record findings and reproduction steps, including any issue that blocks deployment.

## Deploy

- [ ] **D1 — Deploy the web app to Vercel** [#20](https://github.com/Vijay-C-S/preppulse/issues/20)

  **Files touched** `Vercel project settings`, `README.md`

  **Architecture** [Components and request flow](ARCHITECTURE.md#components-and-request-flow)

  **Acceptance criteria**

  - Deploy the repository and smoke-test the page and analysis route.
  - Record the verified deployment URL in the README.

## Automate

- [ ] **A1 — Add the CI workflow** [#21](https://github.com/Vijay-C-S/preppulse/issues/21)

  **Files touched** `.github/workflows/ci.yml`

  **Architecture** [Clock and test boundary](ARCHITECTURE.md#clock-and-test-boundary)

  **Acceptance criteria**

  - Run dependency install, lint, typecheck and tests on pull requests and main pushes.
  - Verify a workflow run reports a failing check as a failed job.

- [ ] **A2 — Implement the Telegram notifier** [#22](https://github.com/Vijay-C-S/preppulse/issues/22)

  **Files touched** `src/lib/notify/telegram.ts`, `tests/notify/telegram.test.ts`, `.env.example`

  **Architecture** [Components and request flow](ARCHITECTURE.md#components-and-request-flow)

  **Acceptance criteria**

  - Format plan links and reasons or an availability summary, then send with a bounded timeout.
  - Verify accepted, rejected and ambiguous responses with mocked requests and keep credentials out of logs.

- [ ] **A3 — Build the daily digest CLI** [#23](https://github.com/Vijay-C-S/preppulse/issues/23)

  **Files touched** `scripts/daily-digest.ts`, `tests/scripts/daily-digest.test.ts`, `.env.example`

  **Architecture** [Components and request flow](ARCHITECTURE.md#components-and-request-flow)

  **Acceptance criteria**

  - Read configured handles and run shared analysis locally with one instant.
  - Call the notifier once and report delivery status through redacted logs and exit status.

- [ ] **A4 — Schedule the daily digest workflow** [#24](https://github.com/Vijay-C-S/preppulse/issues/24)

  **Files touched** `.github/workflows/daily-digest.yml`, `README.md`

  **Architecture** [Components and request flow](ARCHITECTURE.md#components-and-request-flow)

  **Acceptance criteria**

  - Schedule one UTC run per day with concurrency control and map GitHub secrets to the CLI environment.
  - Document a manual run and verify delivery with the configured pilot chat.
