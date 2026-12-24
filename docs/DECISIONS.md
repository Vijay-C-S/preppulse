# PrepPulse v1 decisions

These decisions apply to the three-week pilot. The [architecture](ARCHITECTURE.md) defines the data contracts, scoring rules and operational limits.

## ADR 01 · Rebuild personal progress from public sources

**Context.** Students provide public handles, and the pilot has one configured Telegram chat per scheduled job.

**Decision.** Keep handles in browser localStorage and digest configuration in the job environment or Actions secrets. Cache public source data in a module-level Map and limit Codeforces requests within each process. Reconstruct plans and review dates without a database.

**Consequences.** Clearing browser storage requires re-entering the handles. A cold process fetches fresh data, including the full Codeforces history in one request. Cross-device preferences and an authoritative record of delivered plans are outside v1.

**Alternatives considered.** Rejected shared object storage for v1 because cold fetches cost less pilot effort than provisioning another service.

## ADR 02 · Share analysis between the web route and daily CLI

**Context.** Interactive and scheduled runs need consistent recommendations and compete for the same Codeforces request allowance.

**Decision.** Host the Next.js App Router UI and `POST /api/analyze` on Vercel. The route and daily CLI each call one shared `analyze` function locally. Keep source access in adapters and pass data and time into pure TypeScript functions.

**Consequences.** A scoring change reaches both surfaces together. Separate Vercel instances have independent caches and request limiters. Overlapping requests can trigger upstream throttling, an accepted pilot trade-off.

**Alternatives considered.** Rejected the shared-storage request lease for v1 because coordinating lease expiry and recovery adds complexity for a low-traffic pilot.

## ADR 03 · Base recommendations on Codeforces

**Context.** Codeforces exposes rated problems and judged submissions. LeetCode's unofficial public GraphQL surface provides topic totals and limited recent accepted activity.

**Decision.** Select problems from the Codeforces catalog after checking the student's accepted keys. Use LeetCode to supplement topic counts and observed recency. Compute failure rate from Codeforces alone.

**Consequences.** A LeetCode outage still permits a full Codeforces plan. A LeetCode-only student gets topic guidance. Incomplete Codeforces history postpones problem selection so a previously solved item cannot slip in through a missing history page.

## ADR 04 · Deliver the daily digest from GitHub Actions

**Context.** The pilot needs one scheduled send per configured chat and a record of whether Telegram accepted it.

**Decision.** Run a daily UTC cron workflow with overlapping runs for the same configuration serialized. The workflow runs `scripts/daily-digest.ts`, which imports `src/lib/sources` and `src/lib/core` directly, calls the shared `analyze` function, formats the available result and calls Telegram through the notifier. Keep the bot token and chat ID in Actions secrets.

**Consequences.** The workflow's result supplies delivery evidence. A delayed job uses the actual analysis day. A failed or unconfirmed send is visible in the run log, and manual reruns can duplicate a previously delivered message.

**Alternatives considered.** Rejected routing the job through Vercel and its shared storage for v1 because local analysis avoids an extra deployment dependency.

## ADR 05 · Schedule reviews at topic level

**Context.** Students want to revisit neglected skills while solving fresh problems. Historical submissions record practice without requiring a separate review log.

**Decision.** Reconstruct each topic's review stage from dated outcomes. Use intervals of 1, 3, 7 and 14 UTC days. A failure-only practice day resets the progression. Rank due topics before other weak topics.

**Consequences.** An accepted problem can provide review evidence for several mapped topics. Missing LeetCode dates reduce confidence in inferred recency. The schedule can be reproduced from a fixed snapshot and date in tests.

## ADR 06 · Limit review priority in normal plans

After a break, five overdue reviews could fill the daily plan even when the student had zero solves in their weakest topics. For normal plans, give up to three due topics priority by age, then use weakness to order the rest. An additional due topic can still earn a place on its weakness score. This revises the ranking decision in ADR 05.
