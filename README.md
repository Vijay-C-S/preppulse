# PrepPulse

[![CI](https://github.com/Vijay-C-S/preppulse/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Vijay-C-S/preppulse/actions/workflows/ci.yml)

A coding-practice coach that turns your Codeforces and LeetCode progress into a daily plan for what to solve next.

## Problem

Students preparing for placements often return to familiar problems while topics like dynamic programming and graphs go untouched for weeks. PrepPulse uses public Codeforces and LeetCode progress to suggest what to practise next, as described in the [problem definition and v1 scope](docs/PROBLEM.md).

## Features

- [x] Read public progress from Codeforces and LeetCode.
- [x] Identify weak and neglected topics across both platforms.
- [x] Build a daily practice plan with spaced repetition.
- [x] Send the plan in a daily Telegram digest.

## Live demo

[PrepPulse on Vercel](https://preppulse-orcin-ten.vercel.app)

Enter a public Codeforces handle, a LeetCode handle, or both. No login is needed.

[Watch the demo video (2 min 14 s)](https://youtu.be/Cb-YZLPiMUc)

## Screenshots

A daily plan for a real account, captured on 24 Dec 2026. Each problem says why it was chosen.

![Daily practice plan with five recommended problems and the reason for each](docs/images/daily-plan.png)

Topic progress lists the weakest topics first.

![Topic progress cards with solved counts and weakness scores](docs/images/topic-progress.png)

## Run locally

Use Node.js 22.12 or later.

```sh
git clone https://github.com/Vijay-C-S/preppulse.git
cd preppulse
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000) to view the app.

```sh
npm run lint
npm run typecheck
npm test
npm run test:coverage
npm run build
npm start
```

`npm start` serves the production build.

## Project documents

- [AGENTS.md](AGENTS.md) covers repository layout, commands, and engineering rules.
- [Problem definition](docs/PROBLEM.md) covers student personas, v1 scope, and validation.
- [Data sources](docs/DATA_SOURCES.md) records the Codeforces and LeetCode API findings.
- [Architecture](docs/ARCHITECTURE.md) describes data flow, scoring, and review scheduling.
- [Architecture decisions](docs/DECISIONS.md) records the design choices and their trade-offs.
- [Task checklist](docs/TASKS.md) links the work items and their acceptance criteria.

## Daily digest

The GitHub Actions workflow is scheduled for 00:07 UTC (05:37 IST), after the UTC date rolls over to the new plan day. GitHub can start scheduled runs hours late. Under the previous schedule, the runs started at 09:25 UTC on 22 Dec and 08:59 UTC on 23 Dec. The first run under the current schedule started at 05:48 UTC (11:18 IST) on 25 Dec. The Telegram message includes recommended problems and reviews based on public Codeforces and LeetCode progress.

In the repository, go to **Settings → Secrets and variables → Actions** and add these repository secrets:

- `TELEGRAM_BOT_TOKEN` — token for the Telegram bot.
- `TELEGRAM_CHAT_ID` — ID of the chat that receives the digest.
- `CF_HANDLE` — public Codeforces handle.
- `LC_HANDLE` — public LeetCode handle.

Set both handles to include both platforms. One handle is enough for a single-platform digest.

To run it manually, open **Actions → Daily digest → Run workflow**, or run `gh workflow run daily-digest.yml` from the repository.

### Run the digest locally

For an optional local send, copy [`.env.example`](.env.example) to `.env` in the repository root. Set the bot token, chat ID, and at least one public handle. Leave the unused handle blank for a single-platform digest. Run the following command from the repository root to load the file and send the digest.

```sh
node --env-file=.env --import tsx scripts/daily-digest.ts
```

If you already exported the variables in your shell, run `npm run digest`. Either command attempts to send to the configured Telegram chat.

## Validation

On 26 Dec 2026, a simulation with three invented student profiles passed 11 of 12 checks against the live Codeforces catalog. The failed check is recorded as a known scoring limit. This is not user feedback: friends were asked but had not replied by that date, and the seven-day pilot has not been run.

Run with `npm run simulate`. [Simulated walkthrough](docs/PROBLEM.md#simulated-walkthrough-not-user-feedback)

## How Codex was used

| Stage | Work and evidence |
| --- | --- |
| Understand | [Problem definition and v1 scope](docs/PROBLEM.md) · [Data source feasibility](docs/DATA_SOURCES.md) · [Evidence entry 01](evidence/EVIDENCE_PACK.md#entry-01). |
| Plan | [V1 architecture](docs/ARCHITECTURE.md) · [Architecture decisions](docs/DECISIONS.md) · [Task checklist](docs/TASKS.md) · [Repository layout and engineering rules](AGENTS.md). |
| Build | Scaffold, platform adapters, core logic and dashboard, in [evidence entries 07](evidence/EVIDENCE_PACK.md#entry-07) to 22, except CI in entry 08 and research in entry 10 · [Evidence entry 21](evidence/EVIDENCE_PACK.md#entry-21) · [Evidence entry 22](evidence/EVIDENCE_PACK.md#entry-22) · [PR #39](https://github.com/Vijay-C-S/preppulse/pull/39) · [PR #40](https://github.com/Vijay-C-S/preppulse/pull/40) · Results improvements ([Evidence entry 32](evidence/EVIDENCE_PACK.md#entry-32), [PR #49](https://github.com/Vijay-C-S/preppulse/pull/49)). |
| Test | Core coverage and analysis scenarios · [Evidence entry 26](evidence/EVIDENCE_PACK.md#entry-26) · [PR #44](https://github.com/Vijay-C-S/preppulse/pull/44) · Simulated profiles ([Evidence entry 34](evidence/EVIDENCE_PACK.md#entry-34), [PR #53](https://github.com/Vijay-C-S/preppulse/pull/53)). |
| Review | GitHub PR review and read-only app review · [Evidence entry 27](evidence/EVIDENCE_PACK.md#entry-27) · [PR #44](https://github.com/Vijay-C-S/preppulse/pull/44) · [PR #45](https://github.com/Vijay-C-S/preppulse/pull/45) · [PR #46](https://github.com/Vijay-C-S/preppulse/pull/46) · [PR #47](https://github.com/Vijay-C-S/preppulse/pull/47). Source deadlines, solved-problem filtering, and other fixes after review and real-data checks · [Evidence entry 28](evidence/EVIDENCE_PACK.md#entry-28) · [Evidence entry 29](evidence/EVIDENCE_PACK.md#entry-29) · [Evidence entry 30](evidence/EVIDENCE_PACK.md#entry-30) · Weak-topic ranking ([Evidence entry 31](evidence/EVIDENCE_PACK.md#entry-31), [PR #48](https://github.com/Vijay-C-S/preppulse/pull/48)). |
| Document | Evidence pack maintenance ([Evidence entry 02](evidence/EVIDENCE_PACK.md#entry-02)) · Simulation results and pilot status ([Evidence entry 34 (b)](evidence/EVIDENCE_PACK.md#entry-34)) · Stage mapping and setup instructions ([Evidence entry 35](evidence/EVIDENCE_PACK.md#entry-35)). |
| Ship | Vercel deployment and production smoke tests · [Evidence entry 23](evidence/EVIDENCE_PACK.md#entry-23) · [PR #41](https://github.com/Vijay-C-S/preppulse/pull/41). |
| Automate | Telegram digest and daily GitHub Actions schedule · [Evidence entry 24](evidence/EVIDENCE_PACK.md#entry-24) · [Evidence entry 25](evidence/EVIDENCE_PACK.md#entry-25) · [PR #42](https://github.com/Vijay-C-S/preppulse/pull/42) · [PR #43](https://github.com/Vijay-C-S/preppulse/pull/43) · Digest schedule change ([Evidence entry 33](evidence/EVIDENCE_PACK.md#entry-33), [PR #50](https://github.com/Vijay-C-S/preppulse/pull/50)). |

[Model and effort summary](evidence/EVIDENCE_PACK.md#model-and-effort-summary)
