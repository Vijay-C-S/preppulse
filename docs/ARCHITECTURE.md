# PrepPulse v1 architecture

A student enters either public handle and sees available topic progress. With a complete Codeforces solve history, PrepPulse can also suggest three to five unsolved problems. The web view and daily digest use the same `analyze` function and planning rules. [Pilot scope](PROBLEM.md) · [Source fields and failure examples](DATA_SOURCES.md)

## Components and request flow

```mermaid
flowchart LR
  ui["Next.js UI · handles in localStorage"] -->|handles| route["POST /api/analyze · Vercel"]
  job["GitHub Actions · scripts/daily-digest.ts"] -->|local call| analyze["analyze · runs in each caller's process"]
  route -->|local call| analyze
  analyze --> sources["Source adapters · in-process Map cache"]
  sources --> gate["In-process Codeforces limiter"]
  gate --> cf["Codeforces official API"]
  sources --> lc["LeetCode public GraphQL"]
  sources -->|typed snapshots| analyze
  analyze --> core["Pure core · normalize, score, schedule, select"]
  core -->|plan| analyze
  analyze -->|result| route
  analyze -->|result| job
  route -->|JSON| ui
  job --> notify["Telegram notifier"]
  notify --> chat["Configured Telegram chat"]
```

The App Router handler validates and trims handle strings, requires at least one handle and calls `analyze` with one analysis instant. The function requests the two sources independently. It returns a plan and per-source status, including when only progress is available. Malformed input gets HTTP 400. The UI stores handles locally and renders source age alongside partial results. In GitHub Actions, `scripts/daily-digest.ts` imports `src/lib/sources` and `src/lib/core` directly and calls the same `analyze` function locally with the configured `CF_HANDLE` and/or `LC_HANDLE` and one analysis instant. Only the notifier reads `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`. It sends one summary with links and reasons, or an explicit availability summary, and records Telegram acceptance or failure in the job result.

## Contracts

These TypeScript declarations describe normalized data crossing the adapter, core and presentation boundaries. Dates ending in `Day` are UTC calendar dates (`YYYY-MM-DD`). Instants ending in `At` are ISO 8601 UTC strings.

```ts
type Platform = "cf" | "lc";
type Topic = "implementation" | "math" | "greedy" | "dp" | "graphs" | "trees"
  | "strings" | "search" | "sorting" | "data-structures" | "two-pointers"
  | "bitwise" | "combinatorics" | "geometry";

type SourceIssue = {
  scope: "profile" | "history" | "topicCounts" | "recent" | "catalog" | "tags";
  code: "unknownHandle" | "privateProfile" | "rateLimited" | "timeout"
    | "upstream" | "hiddenOrMissing" | "incomplete" | "stale" | "notConfigured";
  retryAt?: string;
};
type SourceResult<T> =
  | { status: "ok"; data: T; fetchedAt: string }
  | { status: "partial"; data: Partial<T>; fetchedAt: string; issues: SourceIssue[] }
  | { status: "unavailable"; data: null; issues: SourceIssue[] };

type Submission = {
  source: Platform; id: string; problemKey: string; submittedAt: string;
  outcome: "accepted" | "failed" | "unclassified"; topics: Topic[];
};
type TopicStat = {
  topic: Topic; cfSolved: number | null; lcSolved: number | null;
  cfJudged: number; cfFailed: number; lastSolveDay: string | null;
  nextReviewDay: string | null;
};
type WeaknessScore = {
  topic: Topic; deficit: number | null; recency: number | null;
  failure: number | null; score: number | null; confidence: "low" | "normal";
};
type CandidateProblem = {
  key: string; name: string; url: string; rating: number; topics: Topic[];
};
type PlanItem = { problem: CandidateProblem; primaryTopic: Topic; reason: string };
type PracticePlan = {
  planDay: string; stats: TopicStat[]; scores: WeaknessScore[]; items: PlanItem[];
  status: "ready" | "short" | "progressOnly"; explanation: string;
};
```

Use separate source results for the CF profile/history, LC profile activity and shared CF catalog. History payloads include a completeness flag, submissions, and the set of accepted problem keys. LC payloads carry aggregate counts separately from recent submissions. A missing field means unknown. A successfully retrieved empty history is evidence of zero activity. Include a scoped issue for each missing or stale part of a partial result.

## Shared topic taxonomy

The left column is the closed v1 topic list. The other columns are the exact aliases recognized after trimming, lowercasing and replacing runs of whitespace or hyphens with a single space. Match CF tag text and LC tag slugs. Preserve unmapped tags for diagnostics and omit them from scoring. Mapping covers a pilot subset of each platform's vocabulary.

| Topic | Codeforces tags | LeetCode slugs |
| --- | --- | --- |
| implementation | implementation, constructive algorithms, brute force | array, simulation, enumeration |
| math | math, number theory | math, number-theory |
| greedy | greedy | greedy |
| dp | dp | dynamic-programming |
| graphs | graphs, dfs and similar, shortest paths, graph matchings | graph, graph-theory, depth-first-search, breadth-first-search, shortest-path |
| trees | trees | tree, binary-tree, binary-search-tree |
| strings | strings, string suffix structures | string, string-matching, suffix-array |
| search | binary search, ternary search | binary-search |
| sorting | sortings | sorting |
| data-structures | data structures, dsu | hash-table, stack, queue, heap-priority-queue, segment-tree, union-find |
| two-pointers | two pointers | two-pointers, sliding-window |
| bitwise | bitmasks | bit-manipulation, bitmask |
| combinatorics | combinatorics, probabilities | combinatorics, probability-and-statistics |
| geometry | geometry | geometry |

Count each distinct CF problem once per mapped topic. Multiple submissions can still supply multiple judged attempts. Within LC's aggregate counts, take the maximum across aliases for a topic. This gives a conservative lower bound because the same problem can appear under several aliases and the aggregate has no problem IDs. Add counts across platforms as separate catalogs. Never add recent LC submissions to its aggregate. Attribute their dates only when cached question metadata resolves the slug to topics.

## Weakness scoring

Use all 14 topics as the comparison set. Use complete CF history for CF counts and complete LC skill groups for LC counts. In a usable count source, an absent tag contributes zero. Drop an incomplete count source from the comparison for every topic to keep denominators comparable. Other independently usable signals from that source can still contribute.

For topic t, let S be its summed count from usable sources and A be the arithmetic mean of those counts across the 14 topics. Compute the following terms in [0, 1].

| Signal | Weight | Definition |
| --- | ---: | --- |
| Solved deficit D | 0.45 | max(0, 1 − S/A). Omit when no count source is usable or A = 0. |
| Recency R | 0.35 | min(1, days since the latest observed tagged acceptance / 14). Omit when there is no dated solve. |
| Failure F | 0.20 | CF failed attempts divided by CF judged attempts in the topic. Omit with zero judged attempts or incomplete CF history. |

Use UTC day differences through the analysis instant. Deduplicate submissions by platform and ID. Count CF OK as accepted and contestant failures such as wrong answer, compilation error and time limit exceeded as failed. Exclude pending, skipped, system/judge failures and unfamiliar verdicts from both sides of the ratio. LC contributes no failure observations. The score is 100 × the sum of available weighted terms divided by the sum of their weights. Keep full precision for ranking and display rounded whole numbers. With no usable term, return null.

**Worked example.** LC is unavailable. A complete CF history has 56 topic credits across 14 topics, so A = 4. DP has two distinct solved problems, its latest solve was seven days ago, and three of its five judged attempts failed. D = 0.5, R = 0.5, F = 0.6. The score is 100 × (0.45 × 0.5 + 0.35 × 0.5 + 0.20 × 0.6) = 52. With only LC data, D = 0.5 and R = 0.5 would give 100 × 0.40 / 0.80 = 50. A recent list without tags would leave only D available.

**Cold start.** Below five distinct observed tagged, judged submissions across both platforms, label scores low confidence. Aggregate counts alone cannot establish the number of dated attempts. Keep the student's observed stats visible and use the starter topic order implementation, math, sorting, then the remaining topics by ID. For example, an unrated CF newcomer with a confirmed empty history starts at rating 800 with this order. A missing CF handle permits topic guidance only.

## Topic reviews

Reconstruct each topic's schedule from observed events ordered by UTC day. Group multiple submissions into one daily outcome. Any tagged acceptance wins that day, otherwise a judged CF failure marks a failed practice day. Missing LC activity supplies no event. Ignore future events.

- The first successful practice day schedules review one day later. A success on or after the due day advances the interval through 1, 3, 7 and 14 days, capped at 14. Count at most one advance per day and anchor the next due day to the actual success date.
- A success before the due day leaves the due date in place. A failure-only day resets the progression and makes the topic due the following day. The next success after a reset starts again at the one-day interval. With no further attempt, the topic stays due.
- An unobserved topic has no due date. Viewing a plan, receiving a digest or missing a day does not advance the interval. For example, successes on Dec 1, 2 and 5 yield due dates Dec 2, 5 and 12. Failure alone on Dec 8 moves the due date to Dec 9.

## Selecting the daily practice plan

1. Require a fresh, complete CF accepted-key set and a usable catalog. On refresh, fetch the full history with a single `user.status?handle=<handle>` request, omitting `from` and `count`. Preserve all accepted keys, including problems with no mapped tags. A partial first sync returns progress only. Before ranking, exclude each exact accepted key. If that key appears anywhere in the catalog, including among unrated entries, the solve applies only to that key. If the key is absent, also exclude candidates whose nonblank title matches exactly and whose contest ID is one lower, one higher, or in the same recorded contest group as the solve. The problem indices can differ.
2. Use regular rated catalog entries identified by contest ID and index, with a problem link and at least one mapped topic. Use CF user rating when available, otherwise the median rating of known rated accepted problems, otherwise 800. Start within ±200 rating points and widen once to ±400 only if fewer than three eligible selections fit.
3. For normal plans, place up to three due topics first, oldest due date first, breaking same-day ties by descending weakness. Rank all remaining topics by descending weakness regardless of due date. In both groups, null scores come last when comparing weakness, and equal scores follow `TOPICS` order from `src/lib/types.ts`. For cold starts, rank all due topics first by oldest due date and use the starter order for remaining ties. Visit topics in rounds, taking one eligible problem per topic per round until five items or exhaustion. Within a topic prefer the smallest absolute rating difference, then lower rating, numeric contest ID and ordinal index. On widening keep existing picks and fill remaining slots with the same rules.
4. The topic that selects a multi-tag problem becomes its primary practice topic. Enforce the two-item limit per assigned topic and a global set of selected keys across rounds and rating bands. Stop with three to five items when available. If fewer than three survive, return the actual count with `short` and the limiting condition. With missing prerequisites return `progressOnly` and explain which source is needed.
5. Explain why each item was picked and include its rating and the target. For due topics, describe the time since the last solve relative to the UTC plan day. Use today or yesterday, then days below 14, whole weeks below 60 days, and whole 30-day months from 60 days onward. When the last solve is unknown, say the topic is due for another try. For other non-starter picks, explain when at least one solved count is known and all known counts are zero. Otherwise, give the rounded weakness score out of 100 or say it is unavailable. Identify every cold-start pick as starter practice. Use fixed snapshots and explicit sort keys with ordinal string comparisons so adapter order and randomness cannot change a plan.

The local contest list in `src/lib/core/codeforces-problems.ts` covers confirmed divisions and mirrors with nonconsecutive IDs, such as 1413 and 1434. Consecutive pairs are covered automatically. Retain a multi-contest group if any pair in it needs the list. Planning uses the existing history and catalog responses. The list draws on [CFTracker shared-problem records](https://github.com/mbashem/cftracker/blob/main/src/data/saved_api/related.json) and its [contest list](https://github.com/mbashem/cftracker/blob/main/src/data/saved_api/contests_data.json).

## Fetching, caching and failures

Each Codeforces request has 20 seconds from enqueueing to start its last attempt, including time spent behind other requests and waiting to retry. If the next permitted start falls beyond that deadline, the limiter immediately returns a scoped `rateLimited` issue with `retryAt`. Later requests observe the full cooldown, and eligible stale snapshots remain available.

After reading the LeetCode profile, the adapter gives tag lookups for up to 20 distinct recent problem slugs a shared eight-second deadline. At expiry it aborts the active lookup and returns a `tags` timeout issue alongside the counts and submissions. Completed lookups still supply topics and remain cached.

| Cache entry | Key | Fresh TTL | On expiry |
| --- | --- | --- | --- |
| Public user snapshot | Platform, normalized handle, schema version | 15 minutes | Refresh the user snapshot. Show last good progress for up to 24 hours with age and a stale issue. |
| CF problem catalog | Standard problemset, language, schema version | 24 hours | Refresh once for all handles. A labeled cached catalog up to seven days old can still supply candidates. |
| LC problem topics | Question slug, schema version | Seven days | Refresh when a recent solve needs topic attribution. A lookup failure leaves the solve untagged. |

Use a module-level `Map` in `src/lib/sources` for the entries above. Coalesce concurrent refreshes for the same key within the process. Replace a complete CF history snapshot only after the full response has been received and validated. Stale or incomplete history can show progress but cannot establish recommendation eligibility.

Queue every CF request, including retries, through one in-process limiter in `src/lib/sources`. Serialize fetches and space their start times at least two seconds apart. Each Vercel instance has its own cache and limiter, and each Actions run starts with its own empty cache. Concurrent processes may duplicate a fetch or hit the upstream limit despite local spacing. This trade-off is acceptable for pilot traffic.

Read CF failure envelopes and LC GraphQL field errors even on HTTP 200. Mark an explicit unknown handle as an input issue. Use `privateProfile` only with an explicit visibility signal, otherwise mark missing data `hiddenOrMissing`. An empty recent LC list alone cannot establish privacy. Apply a 10-second timeout to upstream requests. On throttling honor Retry-After when present, otherwise defer the next refresh with bounded exponential backoff (starting at two seconds, capped at one minute); never bypass the CF gate. Keep the unaffected platform usable. Redact tokens and chat IDs from job logs. Report an ambiguous Telegram send as unconfirmed to avoid blindly sending a duplicate.

## Clock and test boundary

Adapters own I/O, parsing, cache expiry, retry timers and rate limiting. Each caller captures `asOf` once and the shared analysis function derives the UTC plan day from it. Pass that instant, source snapshots and policy constants into the core. Normalize timestamps to UTC and exclude events later than the cutoff. Count aggregates reflect their snapshot vintage. The core reads no environment, clock, cache or network. Feed fixed snapshots and dates to Vitest for every core function, including UTC midnight, multi-tag aliases, missing terms, empty histories, failure resets, the 14-day cap, overlapping candidates, exact rating boundaries and a shuffled catalog producing the same plan.
