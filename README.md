# PrepPulse

[![CI](https://github.com/Vijay-C-S/preppulse/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Vijay-C-S/preppulse/actions/workflows/ci.yml)

A coding-practice coach that turns your Codeforces and LeetCode progress into a daily plan for what to solve next.

## Problem

Students preparing for placements often return to familiar problems while topics like dynamic programming and graphs go untouched for weeks. PrepPulse uses public Codeforces and LeetCode progress to suggest what to practise next, as described in the [problem definition and v1 scope](docs/PROBLEM.md).

## Features

- [ ] Read public progress from Codeforces and LeetCode.
- [ ] Identify weak and neglected topics across both platforms.
- [ ] Build a daily practice plan with spaced repetition.
- [ ] Send the plan in a daily Telegram digest.

## Live demo

[PrepPulse on Vercel](https://preppulse-orcin-ten.vercel.app)

## Run locally

Use Node.js 22.12 or later.

```sh
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000) to view the starter page.

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

`npm start` serves the production build.

## How Codex was used

| Stage | Work and evidence |
| --- | --- |
| Understand | [Problem definition and v1 scope](docs/PROBLEM.md) · [Data source feasibility](docs/DATA_SOURCES.md) · [Evidence entry 01](evidence/EVIDENCE_PACK.md#entry-01). |
| Plan | [V1 architecture](docs/ARCHITECTURE.md) · [Architecture decisions](docs/DECISIONS.md) · [Task checklist](docs/TASKS.md) · [Repository layout and engineering rules](AGENTS.md). |
| Build | Pending |
| Test | Pending |
| Review | Pending |
| Debug | Pending |
| Deploy | Done |
| Automate | Pending |
