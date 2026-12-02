# Codex Evidence Pack

| Stage | Surface requested | Model requested | Reasoning effort requested | Why | Commit/PR |
| --- | --- | --- | --- | --- | --- |
| Understand / Plan | Codex CLI | GPT 6.2 Astra | Medium | The agent rules need judgment. The repository structure is already specified. | [`42a16b1`](https://github.com/Vijay-C-S/preppulse/commit/42a16b19ea09452c40dca590d503defa1d80cfcc) |
| Housekeeping | Codex CLI | GPT 6.2 Sol | Low | Small mechanical doc edits don't need deep reasoning; low effort is faster and cheaper. | [Entry 02](#entry-02) |
| Understand ([Entry 03, Run A](#run-a)) | Codex cloud | GPT 6.2 Astra | High | Open-ended reasoning about users and scope benefits from deeper reasoning; wrong scope is expensive later. | [PR #1](https://github.com/Vijay-C-S/preppulse/pull/1) |
| Understand ([Entry 03, Run B](#run-b)) | Codex cloud | GPT 6.2 Sol | Low | Downshifted for a precisely specified correction; no open-ended reasoning needed. | [PR #1](https://github.com/Vijay-C-S/preppulse/pull/1) |
| Understand ([Entry 04](#entry-04)) | Codex CLI | GPT 6.2 Sol | Medium | Well-defined investigation, but API quirks and rate limits need care; medium is enough, high would be overkill. | [`f3dc9a9`](https://github.com/Vijay-C-S/preppulse/commit/f3dc9a9) |

## Entry 01

**Date** 2026-11-30  
**Surface, model, effort** Codex CLI, GPT 6.2 Astra, Medium.  
**Why this choice** Medium effort fits a well-defined scaffold with a few durable engineering decisions.

### Exact prompt

```text
I'm starting a solo project called "PrepPulse" for a 1-month Codex build challenge.
PrepPulse is a coding-practice coach for students: it reads a user's public progress from
Codeforces (official API) and LeetCode (public GraphQL), detects weak/neglected topics,
builds a daily practice plan with spaced repetition, and sends a daily Telegram digest.
Planned stack: Next.js App Router + TypeScript strict, Tailwind, Vitest, Vercel, GitHub Actions.
No database in v1 (localStorage in browser; env vars for the daily digest).

Create the project foundation (no app code yet):
1. AGENTS.md - instructions for coding agents: project summary, stack, repo layout
   (src/app, src/lib/sources, src/lib/core [pure logic only], src/lib/notify, scripts, tests,
   docs, evidence), commands (dev/test/lint/tsc/build), rules (pure core with injected time,
   tests for every core function, all checks must pass before finishing, no secrets in code,
   small focused changes, respect API rate limits), and a "Done means" definition.
2. README.md - title, one-line pitch, placeholder sections: Problem, Features (checklist),
   Live demo, Run locally, and a "How Codex was used" table with the 8 stages
   (Understand, Plan, Build, Test, Review, Debug, Deploy, Automate).
3. evidence/EVIDENCE_PACK.md - a "Codex Evidence Pack": summary table (stage, surface, model,
   reasoning effort, why, commit/PR) and an entry template (date, surface, model, effort,
   why this choice, exact prompt, what Codex did, what I accepted/changed, result, learning).
   Also create evidence/screenshots/.gitkeep.
4. .gitignore for Node/Next.js/Vercel, including all .env files.
Then commit with message "chore: project foundation (AGENTS.md, README, evidence pack)".
```

**What Codex did** Documented the project scope, directory responsibilities, commands, and test expectations. Created the evidence log and ignore rules.  
**What I accepted/changed** I reviewed the generated AGENTS.md, README and .gitignore and accepted them as-is.  
**Result** Project foundation committed in [`42a16b1`](https://github.com/Vijay-C-S/preppulse/commit/42a16b19ea09452c40dca590d503defa1d80cfcc).

![Entry 01 foundation screenshot](screenshots/01-foundation.png)

**Learning** Injecting time lets a scheduler test the exact day a topic becomes due.

## Entry 02

**Date** 2026-12-01  
**Surface, model, effort** Codex CLI, GPT 6.2 Sol, low.  
**Why this choice** Small mechanical doc edits don't need deep reasoning; low effort is faster and cheaper.

### Exact prompt

```text
Small housekeeping fix, no app code:

1. In evidence/EVIDENCE_PACK.md, Entry 01:
   - Surface: Codex CLI. Model: GPT 6.2 Astra . Reasoning effort: Medium.
     Remove the "not independently verified" wording.
   - "What I accepted/changed": I reviewed the generated AGENTS.md, README and
     .gitignore and accepted them as-is.
   - "Result": link commit 42a16b1 and the screenshot
     evidence/screenshots/01-foundation.png (embed it as a markdown image).
   - Update the summary table row to match.
   Keep everything else in the file unchanged.

2. In .gitignore, remove the "_private/" line.

3. Add a new Entry 02 for this fix: surface Codex CLI, model GPT 6.2 Sol, effort low,
   why: "Small mechanical doc edits don't need deep reasoning; low effort is
   faster and cheaper." Include this exact prompt.

Commit as "docs: complete evidence entry 01, tidy .gitignore" and show me the diff.
```

**What Codex did** Updated Entry 01 and its summary row, embedded the foundation screenshot, and removed the `_private/` ignore rule.  
**What I accepted/changed** Accepted as-is after reviewing the diff.  
**Result** Recorded in `docs: complete evidence entry 01, tidy .gitignore`.

**Learning** Low effort is enough when the prompt specifies every edit.

## Entry 03

**Date** 2026-12-01  
**Stage** Understand

### Run A

**Surface, model, effort** Codex cloud, GPT 6.2 Astra, high.  
**Why this choice** Open-ended reasoning about users and scope benefits from deeper reasoning; wrong scope is expensive later.

#### Exact prompt

```text
Read AGENTS.md and README.md first.

PrepPulse is a coding-practice coach. Problem: students preparing for placements practice
randomly, keep solving topics they already like, and quietly avoid weak topics (DP, graphs,
etc.) for weeks, even though Codeforces and LeetCode show their full history.

Create docs/PROBLEM.md containing:
1. Problem statement (3-4 sentences).
2. Three realistic personas: 2nd-year beginner, final-year placement prep, CP enthusiast.
   For each: current workflow, specific pain points, what "better" looks like.
3. Eight interview questions to validate the problem with 3-5 students.
4. An empty "Interview findings" section with a table: Person (anonymised), Year,
   Platforms used, Biggest pain, Would use a daily Telegram plan? (Y/N), Quote.
5. Success metrics for v1 (measurable, e.g. % of plan items completed per week).
6. v1 scope: MUST-have vs NOT-in-v1, sized for one developer shipping in 3 weeks.
7. Risks and assumptions (e.g. LeetCode GraphQL is unofficial).

Also update the README "Problem" section to a 2-sentence summary linking docs/PROBLEM.md,
and set the README "Understand" row to reference docs/PROBLEM.md.
Docs only, no app code. Open a PR titled "docs: problem definition and v1 scope".
```

**What Codex did** Created `docs/PROBLEM.md`, linked it from the README's Problem section and Understand row, and opened [PR #1](https://github.com/Vijay-C-S/preppulse/pull/1).

### Run B

**Surface, model, effort** Codex cloud follow-up on the same task, GPT 6.2 Sol, low.  
**Why this choice** Downshifted for a precisely specified correction; no open-ended reasoning needed.

#### Exact prompt

```text
Scope correction for this PR: individual problem recommendations ARE in v1.
- Remove "individual problem recommendations" from NOT-in-v1.
- Week 2 MUST-have: the daily plan has 3-5 concrete Codeforces problems
  (chosen by weak topic and a rating near the student's level, excluding
  already-solved problems), each with a link and a one-line reason.
- Week 3: the Telegram digest includes those problem links.
- Update the "Weekly plan completion" metric so it counts the planned problems solved.
Keep everything else unchanged. Update the PR.
```

**What Codex did** Added commit `docs: include problem recommendations in v1` to PR #1.

**What I accepted/changed** I accepted the personas, questions, metrics and risks, but rejected the scope that excluded problem recommendations, because concrete daily problem links are the core value, so I had Codex correct it.  
**Result** [PR #1](https://github.com/Vijay-C-S/preppulse/pull/1) merged.

![Entry 03 problem definition screenshot](screenshots/03-problem.png)

**Learning** Review AI-proposed scope against the product's core value. A reasonable-looking scope can quietly drop the main feature.

## Entry 04

**Date** 2026-12-02\
**Stage** Understand\
**Surface, model, effort** Codex CLI, GPT 6.2 Sol, medium.\
**Why this choice** Well-defined investigation, but API quirks and rate limits need care; medium is enough, high would be overkill.

### Exact prompt

```text
Read AGENTS.md and docs/PROBLEM.md first.

Investigate the data sources for PrepPulse (no app code yet):
1. Codeforces official API: user.info, user.status and problemset.problems. Which fields give
   problem tags, rating, verdict and submission time? What are the rate limits and error responses
   (unknown handle, rate limited)?
2. LeetCode public GraphQL (https://leetcode.com/graphql): which queries return a user's solved
   counts per topic tag and recent accepted submissions? Note the limitations, how private or
   unknown profiles behave, and that the API is unofficial.

Write a small throwaway script, scripts/explore-apis.ts, runnable with `npx tsx scripts/explore-apis.ts <cfHandle> <lcHandle>`
(default Codeforces handle "tourist"). It fetches both platforms and prints a short summary: solved count per tag,
5 most recent accepted problems, and how long each request took. Use a 10s timeout on every fetch
and wait at least 1 second between Codeforces requests. No secrets.

Then write docs/DATA_SOURCES.md: endpoints, the fields we will use, sample response shapes (trimmed),
rate limits, error cases, risks, and fallbacks (e.g. if LeetCode GraphQL breaks, Codeforces alone still works).
Update the README "Understand" row to also link docs/DATA_SOURCES.md.

Commit as "docs: data source feasibility" and push.
```

**What Codex did** Wrote `scripts/explore-apis.ts` and `docs/DATA_SOURCES.md`, ran live checks against tourist (Codeforces) and lee215 (LeetCode), and confirmed that unknown handles return errors on both platforms.

**What I accepted/changed** Accepted the probe and the documentation. Codex found that the official Codeforces limit is one request every two seconds, which contradicted AGENTS.md (one per second), so I had AGENTS.md rule 4 corrected. LeetCode private-profile behaviour is still unverified and is noted as a risk.

**Result** Commit [`f3dc9a9`](https://github.com/Vijay-C-S/preppulse/commit/f3dc9a9) plus this commit.

![Entry 04 API probe screenshot](screenshots/04-apis.png)

**Learning** Check agent rules against the official API docs. A wrong limit in AGENTS.md would have been copied into every fetcher.

## Entry template

- Date:
- Surface:
- Model:
- Reasoning effort:
- Why this choice:
- Exact prompt (paste verbatim):
- What Codex did:
- What I accepted/changed:
- Result (include commit/PR and screenshot):
- Learning:
