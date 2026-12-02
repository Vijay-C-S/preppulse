# PrepPulse v1 decisions

These decisions apply to the three-week pilot. The [architecture](ARCHITECTURE.md) defines the data contracts, scoring rules and operational limits.

## ADR 01 · Rebuild personal progress from public sources

**Context.** Students provide public handles, and the pilot has one configured Telegram chat per scheduled job.

**Decision.** Keep handles in browser localStorage and digest configuration in the job environment or Actions secrets. Use disposable shared object storage for public snapshots, the catalog and the Codeforces request lease. Reconstruct plans and review dates without a database.

**Consequences.** Clearing browser storage requires re-entering the handles. Cache loss costs upstream reads and can temporarily limit recommendations while a full history rebuilds. Cross-device preferences and an authoritative record of delivered plans are outside v1.

## ADR 02 · Share one analysis route on Vercel

**Context.** Interactive and scheduled runs need consistent recommendations and compete for the same Codeforces request allowance.

**Decision.** Host the Next.js App Router UI and `POST /api/analyze` on Vercel. Both callers use the route. Keep source access in adapters and pass data and time into pure TypeScript functions.

**Consequences.** A scoring change reaches both surfaces together. Concurrent instances need shared cache coordination. Long history imports must checkpoint before the route deadline.

## ADR 03 · Base recommendations on Codeforces

**Context.** Codeforces exposes rated problems and judged submissions. LeetCode's unofficial public GraphQL surface provides topic totals and limited recent accepted activity.

**Decision.** Select problems from the Codeforces catalog after checking the student's accepted keys. Use LeetCode to supplement topic counts and observed recency. Compute failure rate from Codeforces alone.

**Consequences.** A LeetCode outage still permits a full Codeforces plan. A LeetCode-only student gets topic guidance. Incomplete Codeforces history postpones problem selection so a previously solved item cannot slip in through a missing history page.

## ADR 04 · Deliver the daily digest from GitHub Actions

**Context.** The pilot needs one scheduled send per configured chat and a record of whether Telegram accepted it.

**Decision.** Run a daily UTC cron workflow with overlapping runs for the same configuration serialized. Its CLI requests analysis from Vercel, formats the available result and calls Telegram through the notifier. Keep the bot token and chat ID in Actions secrets.

**Consequences.** The workflow's result supplies delivery evidence. A delayed job uses the actual analysis day. A failed or unconfirmed send is visible in the run log, and manual reruns can duplicate a previously delivered message.

## ADR 05 · Schedule reviews at topic level

**Context.** Students want to revisit neglected skills while solving fresh problems. Historical submissions record practice without requiring a separate review log.

**Decision.** Reconstruct each topic's review stage from dated outcomes. Use intervals of 1, 3, 7 and 14 UTC days. A failure-only practice day resets the progression. Rank due topics before other weak topics.

**Consequences.** An accepted problem can provide review evidence for several mapped topics. Missing LeetCode dates reduce confidence in inferred recency. The schedule can be reproduced from a fixed snapshot and date in tests.
