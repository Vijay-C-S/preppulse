# Codex Evidence Pack

## Stage names

Entries keep the stage labels used at the time. Deploy corresponds to Ship, and the [README stage table](../README.md#how-codex-was-used) lists Debug entries under Review.

## Codex capabilities used

| Capability | How it was used here | Evidence |
| --- | --- | --- |
| Codex CLI | Set up the project and added coverage thresholds and analysis scenario tests. | [Entry 07](#entry-07), [Entry 26](#entry-26) |
| Headless `codex exec` | Built the LeetCode profile adapter, ran a read-only app review, and added and documented the simulation. | [Entry 14](#entry-14), [Entry 27 (b)](#entry-27), [Entry 34](#entry-34) |
| Codex VS Code extension | Defined shared analysis types and implemented Codeforces profile and history fetching. | [Entry 09](#entry-09), [Entry 12 (a)](#entry-12) |
| Codex cloud | Drafted the problem brief and revised the scope in a follow-up run on the same PR. | [Entry 03, Run A](#run-a), [Entry 03, Run B](#run-b) |
| Web search | Used `--search` to find public discussions and map them to the student personas. | [Entry 10](#entry-10) |
| GitHub `@codex review` | Reviewed PRs #44 through #47 for correctness, error handling, and test gaps. | [Entry 27 (a)](#entry-27) |
| Read-only sandbox review | Checked the app for failure handling, secrets handling, core purity, and accessibility. | [Entry 27 (b)](#entry-27) |
| `AGENTS.md` | Recorded repository rules and used them for the app scaffold and read-only review. | [Entry 01](#entry-01), [Entry 07](#entry-07), [Entry 27 (b)](#entry-27) |

## Run summary

| Stage | Surface requested | Model requested | Reasoning effort requested | Why | Commit/PR |
| --- | --- | --- | --- | --- | --- |
| Understand / Plan | Codex CLI | GPT 6.2 Astra | Medium | The agent rules need judgment. The repository structure is already specified. | [`42a16b1`](https://github.com/Vijay-C-S/preppulse/commit/42a16b19ea09452c40dca590d503defa1d80cfcc) |
| Housekeeping | Codex CLI | GPT 6.2 Sol | Low | Small mechanical doc edits don't need deep reasoning; low effort is faster and cheaper. | [Entry 02](#entry-02) |
| Understand ([Entry 03, Run A](#run-a)) | Codex cloud | GPT 6.2 Astra | High | Open-ended reasoning about users and scope benefits from deeper reasoning; wrong scope is expensive later. | [PR #1](https://github.com/Vijay-C-S/preppulse/pull/1) |
| Understand ([Entry 03, Run B](#run-b)) | Codex cloud | GPT 6.2 Sol | Low | Downshifted for a precisely specified correction; no open-ended reasoning needed. | [PR #1](https://github.com/Vijay-C-S/preppulse/pull/1) |
| Understand ([Entry 04](#entry-04)) | Codex CLI | GPT 6.2 Sol | Medium | Well-defined investigation, but API quirks and rate limits need care; medium is enough, high would be overkill. | [`f3dc9a9`](https://github.com/Vijay-C-S/preppulse/commit/f3dc9a9) |
| Plan ([Entry 05, Run A](#run-a--architecture-design)) | Codex CLI | GPT 6.2 Astra | High | Architecture decisions are expensive to change later and the scoring formula needs careful reasoning, so I upshifted to the strong model at high effort. | [`a8bf13e`](https://github.com/Vijay-C-S/preppulse/commit/a8bf13e) |
| Plan ([Entry 05, Run B](#run-b--infrastructure-simplification)) | Codex CLI | GPT 6.2 Astra | Medium | The direction is decided, but the change spans two documents and must stay consistent, so the strong model at medium. High isn't needed because I'm not asking it to design anything new. | [`2eaf74d`](https://github.com/Vijay-C-S/preppulse/commit/2eaf74d) |
| Plan ([Entry 06](#entry-06)) | Codex CLI | GPT 6.2 Sol | Low | Turning a finished design into a checklist is mechanical, so low effort is enough. | [`0eb8213`](https://github.com/Vijay-C-S/preppulse/commit/0eb8213) |
| Build ([Entry 07](#entry-07)) | Codex CLI | GPT 6.2 Sol | Low | The scaffold task specified the stack, files to preserve, and verification commands. | [PR #25](https://github.com/Vijay-C-S/preppulse/pull/25), [05b5609](https://github.com/Vijay-C-S/preppulse/commit/05b5609), [5632820](https://github.com/Vijay-C-S/preppulse/commit/5632820) |
| Automate ([Entry 08 (a)](#entry-08)) | Codex CLI | GPT 6.2 Sol | Low | The task specified the CI workflow steps. | [PR #26](https://github.com/Vijay-C-S/preppulse/pull/26), [1108471](https://github.com/Vijay-C-S/preppulse/commit/1108471) |
| Automate ([Entry 08 (b)](#entry-08)) | Codex CLI | GPT 6.2 Sol | Low | The follow-up specified a failure-and-recovery check. | [PR #26](https://github.com/Vijay-C-S/preppulse/pull/26), [5e7116a](https://github.com/Vijay-C-S/preppulse/commit/5e7116a), [4b4023e](https://github.com/Vijay-C-S/preppulse/commit/4b4023e) |
| Build ([Entry 09](#entry-09)) | Codex VS Code extension | GPT 6.2 Sol | Medium | The task needed a check that exported types and discriminated unions matched the specified contract. | [PR #27](https://github.com/Vijay-C-S/preppulse/pull/27), [4cadf11](https://github.com/Vijay-C-S/preppulse/commit/4cadf11) |
| Understand ([Entry 10](#entry-10)) | Codex CLI with `--search` | GPT 6.2 Astra | Medium | Search supported verification while medium effort fit mapping public discussions to three personas and checking the evidence for each claim. | [PR #28](https://github.com/Vijay-C-S/preppulse/pull/28), [39171dd](https://github.com/Vijay-C-S/preppulse/commit/39171dd), [f156286](https://github.com/Vijay-C-S/preppulse/commit/f156286) |
| Build ([Entry 11](#entry-11)) | Codex CLI | GPT 6.2 Sol | High | Cache refreshes, serialized requests and retries, and shared cooldowns needed careful concurrency and timing checks. | [PR #29](https://github.com/Vijay-C-S/preppulse/pull/29), [1c913bb](https://github.com/Vijay-C-S/preppulse/commit/1c913bb) |
| Build ([Entry 12 (a)](#entry-12)) | VS Code extension | GPT 6.2 Sol | Medium | The profile and history needed shared rate limiting, complete snapshot validation, and distinct failure states. | [PR #30](https://github.com/Vijay-C-S/preppulse/pull/30), [bbabab5](https://github.com/Vijay-C-S/preppulse/commit/bbabab5) |
| Build ([Entry 12 (b)](#entry-12)) | not recorded | GPT 6.2 Sol | Low | not recorded | [PR #30](https://github.com/Vijay-C-S/preppulse/pull/30), [6619dab](https://github.com/Vijay-C-S/preppulse/commit/6619dab) |
| Build ([Entry 13 (a)](#entry-13)) | VS Code extension | GPT 6.2 Sol | Low | The catalog work reused the existing cache and limiter. | [PR #31](https://github.com/Vijay-C-S/preppulse/pull/31) |
| Build ([Entry 13 (b)](#entry-13)) | not recorded | GPT 6.2 Sol | Medium | The rebase needed to reconcile two branches that added the same files. | [PR #31](https://github.com/Vijay-C-S/preppulse/pull/31), [6d9f551](https://github.com/Vijay-C-S/preppulse/commit/6d9f551) |
| Build ([Entry 14](#entry-14)) | Codex CLI 0.174 (headless `codex exec`) | GPT 6.2 Sol | Medium | The task ran locally because no GitHub environment was connected for a cloud task. | [PR #32](https://github.com/Vijay-C-S/preppulse/pull/32), [9d410f1](https://github.com/Vijay-C-S/preppulse/commit/9d410f1) |
| Build ([Entry 15](#entry-15)) | Codex CLI | GPT 6.2 Sol | Medium | The change needed to preserve profile activity while adding per-question caching and reusing LeetCode throttling. | [PR #33](https://github.com/Vijay-C-S/preppulse/pull/33), [ac82520](https://github.com/Vijay-C-S/preppulse/commit/ac82520) |
| Build ([Entry 16](#entry-16)) | Codex CLI | GPT 6.2 Astra | High | The shared mapping and counting rules feed every later score. | [PR #34](https://github.com/Vijay-C-S/preppulse/pull/34), [2d97a79](https://github.com/Vijay-C-S/preppulse/commit/2d97a79) |
| Build ([Entry 17](#entry-17)) | Codex CLI | GPT 6.2 Astra | High | Weighted scoring needed care around missing signals and UTC day boundaries. | [PR #35](https://github.com/Vijay-C-S/preppulse/pull/35), [d5b05a5](https://github.com/Vijay-C-S/preppulse/commit/d5b05a5) |
| Build ([Entry 18](#entry-18)) | Codex CLI | GPT 6.2 Astra | High | The task needed careful reasoning about how daily outcomes advance review intervals. | [PR #36](https://github.com/Vijay-C-S/preppulse/pull/36), [2989b98](https://github.com/Vijay-C-S/preppulse/commit/2989b98) |
| Build ([Entry 19](#entry-19)) | Codex CLI | GPT 6.2 Astra | High | The planner combines due dates, cold-start ranking, rating bands, and deterministic selection across overlapping topics. | [PR #37](https://github.com/Vijay-C-S/preppulse/pull/37), [b8b6038](https://github.com/Vijay-C-S/preppulse/commit/b8b6038) |
| Build ([Entry 20](#entry-20)) | Codex CLI | GPT 6.2 Sol | Medium | The task connects existing source adapters and core functions through a shared analysis entry point. | [PR #38](https://github.com/Vijay-C-S/preppulse/pull/38), [6026ba4](https://github.com/Vijay-C-S/preppulse/commit/6026ba4) |
| Build ([Entry 21](#entry-21)) | Codex CLI | GPT 6.2 Sol | Low | The task adds a thin HTTP wrapper around the shared analyzer. | [PR #39](https://github.com/Vijay-C-S/preppulse/pull/39), [2ef17aa](https://github.com/Vijay-C-S/preppulse/commit/2ef17aa) |
| Build ([Entry 22](#entry-22)) | Codex CLI | GPT 6.2 Sol | Medium | The form and results share a dashboard, so both tasks went into one PR to recover schedule. | [PR #40](https://github.com/Vijay-C-S/preppulse/pull/40), [5230a23](https://github.com/Vijay-C-S/preppulse/commit/5230a23) |
| Deploy ([Entry 23](#entry-23)) | Codex CLI | GPT 6.2 Sol | Low | The deployment task needed production smoke tests and a README update. | [PR #41](https://github.com/Vijay-C-S/preppulse/pull/41), [e4f3cca](https://github.com/Vijay-C-S/preppulse/commit/e4f3cca) |
| Automate ([Entry 24](#entry-24)) | Codex CLI | GPT 6.2 Sol | Medium | The digest CLI calls the Telegram notifier, so both could be tested together. | [PR #42](https://github.com/Vijay-C-S/preppulse/pull/42), [69c1ccb](https://github.com/Vijay-C-S/preppulse/commit/69c1ccb) |
| Automate ([Entry 25](#entry-25)) | Codex CLI | GPT 6.2 Sol | Low | The task reused the digest CLI and needed a workflow and instructions for setup and manual runs. | [PR #43](https://github.com/Vijay-C-S/preppulse/pull/43), [91de351](https://github.com/Vijay-C-S/preppulse/commit/91de351) |
| Test ([Entry 26](#entry-26)) | Codex CLI (interactive) | GPT 6.2 Astra | High | The tasks needed reasoning about coverage gaps and how the adapters, cache, limiter, and planner behave together. | [PR #44](https://github.com/Vijay-C-S/preppulse/pull/44), [d738d49](https://github.com/Vijay-C-S/preppulse/commit/d738d49) |
| Review ([Entry 27 (a, PR #44)](#entry-27)) | Codex code review in GitHub | not recorded | not recorded | The GitHub review checked the PR. | [PR #44](https://github.com/Vijay-C-S/preppulse/pull/44) |
| Review ([Entry 27 (a, PR #45)](#entry-27)) | Codex code review in GitHub | not recorded | not recorded | The GitHub review checked the PR. | [PR #45](https://github.com/Vijay-C-S/preppulse/pull/45) |
| Review ([Entry 27 (a, PR #46)](#entry-27)) | Codex code review in GitHub | not recorded | not recorded | The GitHub review checked the PR. | [PR #46](https://github.com/Vijay-C-S/preppulse/pull/46) |
| Review ([Entry 27 (a, PR #47)](#entry-27)) | Codex code review in GitHub | not recorded | not recorded | The GitHub review checked the PR. | [PR #47](https://github.com/Vijay-C-S/preppulse/pull/47) |
| Review ([Entry 27 (b)](#entry-27)) | Headless `codex exec` | GPT 6.2 Astra | High | The read-only review checked failure handling, secrets, core purity, and accessibility. | not recorded |
| Debug ([Entry 28](#entry-28)) | Headless `codex exec` | GPT 6.2 Astra | High | Both high-severity findings involved timing across requests, retries, or enrichment. | [PR #45](https://github.com/Vijay-C-S/preppulse/pull/45), [8184250](https://github.com/Vijay-C-S/preppulse/commit/8184250) |
| Debug ([Entry 29](#entry-29)) | Headless `codex exec` | GPT 6.2 Astra | High | The fix needed to recognize shared problems across paired rounds while preserving different problems with the same title. | [PR #46](https://github.com/Vijay-C-S/preppulse/pull/46), [69bff99](https://github.com/Vijay-C-S/preppulse/commit/69bff99), [6c49f7c](https://github.com/Vijay-C-S/preppulse/commit/6c49f7c) |
| Debug ([Entry 30](#entry-30)) | Headless `codex exec` | GPT 6.2 Sol | Medium | Each of the four review changes was small and already specified. | [PR #47](https://github.com/Vijay-C-S/preppulse/pull/47), [c5e655a](https://github.com/Vijay-C-S/preppulse/commit/c5e655a), [3e7f2a2](https://github.com/Vijay-C-S/preppulse/commit/3e7f2a2), [66ed931](https://github.com/Vijay-C-S/preppulse/commit/66ed931) |
| Debug ([Entry 31](#entry-31)) | Headless `codex exec` | GPT 6.2 Astra | High | The change affects the core ranking rule, so a mistake would affect every plan. | [PR #48](https://github.com/Vijay-C-S/preppulse/pull/48), [c8d8a05](https://github.com/Vijay-C-S/preppulse/commit/c8d8a05) |
| Build ([Entry 32 (a)](#entry-32)) | Headless `codex exec` | GPT 6.2 Sol | Medium | The wording and card changes were specified and touched the planner, site, and digest, so they took medium effort. | [PR #49](https://github.com/Vijay-C-S/preppulse/pull/49), [88c634e](https://github.com/Vijay-C-S/preppulse/commit/88c634e) |
| Build ([Entry 32 (b)](#entry-32)) | Headless `codex exec` | GPT 6.2 Sol | Low | A one-word grammar fix with a named test took low effort. | [PR #49](https://github.com/Vijay-C-S/preppulse/pull/49), [fe3c929](https://github.com/Vijay-C-S/preppulse/commit/fe3c929) |
| Automate ([Entry 33](#entry-33)) | Headless `codex exec` | GPT 6.2 Sol | Low | A one-line schedule change and a README note took low effort. | [PR #50](https://github.com/Vijay-C-S/preppulse/pull/50), [b76a65d](https://github.com/Vijay-C-S/preppulse/commit/b76a65d) |
| Test ([Entry 34 (a)](#entry-34)) | Headless `codex exec` | GPT 6.2 Sol | Medium | Writing the simulation and its tests required medium effort. | [PR #53](https://github.com/Vijay-C-S/preppulse/pull/53), [c946880](https://github.com/Vijay-C-S/preppulse/commit/c946880) |
| Test ([Entry 34 (b)](#entry-34)) | Headless `codex exec` | GPT 6.2 Sol | Low | The documentation edits were specified in the prompt. | [PR #53](https://github.com/Vijay-C-S/preppulse/pull/53) |
| Document ([Entry 35](#entry-35)) | Headless `codex exec` | GPT 6.2 Sol | Medium | The edits were specified, and the stage links, setup commands, and run totals needed verification. | [PR #55](https://github.com/Vijay-C-S/preppulse/pull/55) |

## Model and effort summary

| Model | Low | Medium | High | Effort not recorded | Total |
| --- | ---: | ---: | ---: | ---: | ---: |
| GPT 6.2 Astra | 0 | 3 | 11 | 0 | 14 |
| GPT 6.2 Sol | 14 | 13 | 1 | 0 | 28 |
| not recorded | 0 | 0 | 0 | 4 | 4 |
| Total | 14 | 16 | 12 | 4 | 46 |

Sol at low effort handled tightly specified work, while medium effort covered contract checks and integration. Astra at high effort was used for decisions that could affect every score or plan, and Sol at high effort was used for concurrency and timing. [Entry 07](#entry-07), [Entry 09](#entry-09), [Entry 11](#entry-11), [Entry 16](#entry-16), [Entry 20](#entry-20), [Entry 31](#entry-31)

Low effort was enough to fix the article in review reasons and test all 14 topic labels. High effort was warranted for the ranking change because it affects every plan, and the regression test failed on the old rule. In the high-effort solved-problem fix, tests passed while a real-data check exposed a wrong assumption about matching titles across paired rounds. [Entry 32](#entry-32), [Entry 31](#entry-31), [Entry 29](#entry-29)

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

![Entry 02 housekeeping screenshot](screenshots/02-housekeeping.png)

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

## Entry 05

**Date** 2026-12-02

**Stage** Plan

### Run A · Architecture design

**Surface, model, effort** Codex CLI, GPT 6.2 Astra, high.

**Why this choice** Architecture decisions are expensive to change later and the scoring formula needs careful reasoning, so I upshifted to the strong model at high effort.

#### Exact prompt

```text
Read AGENTS.md, docs/PROBLEM.md and docs/DATA_SOURCES.md first.

Design the v1 architecture for PrepPulse. Do not write implementation code.

Write docs/ARCHITECTURE.md containing:
1. Component diagram (mermaid): sources (Codeforces, LeetCode), cache, core logic, Next.js UI
   + /api/analyze route, Telegram notifier, GitHub Actions daily job.
2. TypeScript types for: Submission, TopicStat, WeaknessScore, CandidateProblem, PracticePlan, PlanItem,
   and a SourceResult type that carries partial or unavailable data (unknown handle, private profile, rate limited).
3. Topic taxonomy: how Codeforces tags and LeetCode topic tags map to one shared topic list (show the mapping table).
4. Weakness scoring formula combining (a) solved count per topic vs the user's average, (b) days since
   the last solve in that topic, (c) failure rate (Codeforces only, since LeetCode exposes no failed verdicts).
   Explain how missing LeetCode data and cold starts (few submissions) are handled, with a worked example.
5. Spaced-repetition rule for revisiting topics (intervals 1, 3, 7, 14 days) and what resets it.
6. Daily plan: pick 3-5 unsolved Codeforces problems from problemset.problems by weak topic, with a rating
   near the user's level, at most 2 per topic, no duplicates, and a one-line reason each. Define tie-breaking
   so results are deterministic for a given date.
7. Error handling, caching (per-user snapshots vs the shared problem catalog, TTLs) and the
   one-request-every-two-seconds Codeforces limit.
8. Where time is injected so that core functions stay pure and testable.

Also write docs/DECISIONS.md with 4-6 short ADRs (context, decision, consequences), e.g. no database in v1,
Next.js on Vercel, Codeforces as the primary source with LeetCode as supplemental, GitHub Actions for the
daily digest, topic-level spaced repetition.

Update the README "Plan" row to link both docs.
Commit as "docs: v1 architecture and decisions" and push.
```

**Result** [`a8bf13e`](https://github.com/Vijay-C-S/preppulse/commit/a8bf13e).

### Run B · Infrastructure simplification

**Surface, model, effort** Codex CLI, GPT 6.2 Astra, medium.

**Why this choice** The direction is decided, but the change spans two documents and must stay consistent, so the strong model at medium. High isn't needed because I'm not asking it to design anything new.

#### Exact prompt

```text
Read AGENTS.md, docs/ARCHITECTURE.md and docs/DECISIONS.md.

Review feedback: the infrastructure is over-engineered for a solo 3-week pilot. Simplify it while keeping
the contracts, taxonomy, weakness scoring, topic reviews and plan selection rules exactly as they are.

1. Remove shared object storage and the distributed Codeforces lease. Use an in-process cache
   (module-level Map with the same TTLs) and an in-process Codeforces limiter (one request every two seconds)
   in src/lib/sources. Document the accepted trade-off: separate Vercel instances do not share cache or limiter,
   which is acceptable for pilot traffic.
2. The daily digest must not call the deployed route. scripts/daily-digest.ts runs in GitHub Actions and imports
   src/lib/sources and src/lib/core directly. Both the route and the script call one shared analyze function so the
   rules stay identical. Update the mermaid diagram.
3. Fetch the full Codeforces history with a single user.status request (omit from/count). Remove pagination,
   checkpointing, resume and periodic rebuild logic. Keep the rule that recommendations need a complete,
   fresh accepted-key set.
4. Update ADR 01, 02 and 04 to match, and add a short "Alternatives considered" line to each one that records the
   shared-storage design as rejected for v1 and why.

Keep every other section unchanged. Commit as "docs: simplify v1 infrastructure" and push.
```

**Result** [`2eaf74d`](https://github.com/Vijay-C-S/preppulse/commit/2eaf74d).

**What Codex did** Run A wrote the architecture (component diagram, typed contracts, 14-topic taxonomy, weighted weakness formula with a worked example, topic review rules, deterministic plan selection, caching and failure handling) and 5 ADRs. Run B removed the shared storage and distributed lease, made the digest call a shared analyze function locally, and replaced paginated history with a single user.status request.

**What I accepted/changed** I accepted the contracts, taxonomy, scoring, reviews and selection rules. I rejected the infrastructure as over-engineered for a solo pilot. Shared object storage with a distributed lease brought back external storage despite "no database in v1". Calling the deployed Vercel route made the digest depend on deploy uptime. Paginated history was unnecessary because user.status returns the full history in one call.

**Result** Commits [`a8bf13e`](https://github.com/Vijay-C-S/preppulse/commit/a8bf13e) and [`2eaf74d`](https://github.com/Vijay-C-S/preppulse/commit/2eaf74d).

![Entry 05 architecture screenshot](screenshots/05-architecture.png)

**Learning** High effort produces thorough designs, but it can over-build. Review generated architecture against the project's real constraints (solo, 3 weeks, no database) and simplify before writing code.

## Entry 06

**Date** 2026-12-02

**Stage** Plan

**Surface, model, effort** Codex CLI, GPT 6.2 Sol, low.

**Why this choice** Turning a finished design into a checklist is mechanical, so low effort is enough.

### Exact prompt

```text
Read AGENTS.md, docs/PROBLEM.md, docs/ARCHITECTURE.md and docs/DECISIONS.md.

Create docs/TASKS.md: an ordered checklist of small tasks, each completable in one Codex session (under 2 hours),
grouped by stage: Build, Test, Review, Deploy, Automate. Include at least: Next.js scaffold, Codeforces adapter
with cache and limiter, LeetCode adapter, topic taxonomy, weakness scoring, topic reviews, plan selection,
shared analyze function, /api/analyze route, UI, coverage, scenario tests, Vercel deploy, CI workflow,
Telegram notifier and daily digest workflow.
Each task: ID (e.g. B1), title, files touched, acceptance criteria (2-4 bullets), and the architecture section it implements.

Then create one GitHub issue per task with gh: title "<ID>: <title>", body = the task's files and
acceptance criteria, and a label per stage (create the labels build, test, review, deploy, automate if missing).
Add each issue number next to its task in docs/TASKS.md.
Update the README "Plan" row to also link docs/TASKS.md.
Commit as "docs: task breakdown and issues" and push.
```

**What Codex did** Created docs/TASKS.md with 23 tasks (B1-B15, T1-T2, R1, D1, A1-A4), each with files, acceptance criteria and an architecture reference, and opened GitHub issues #2-#24 with stage labels.

**What I accepted/changed** Accepted as-is after checking that every architecture section maps to a task.

**Result** Commit [`0eb8213`](https://github.com/Vijay-C-S/preppulse/commit/0eb8213) and [issues #2–#24](https://github.com/Vijay-C-S/preppulse/issues).

![Entry 06 task checklist screenshot](screenshots/06-tasks.png)

**Learning** Issues that carry acceptance criteria turn each future Codex session into a self-contained, checkable task.

## Entry 07

**Date** 2026-12-02

**Stage** Build

**Surface, model, effort** Codex CLI, GPT 6.2 Sol, low.

**Why this choice** B1 specified the stack, files to preserve and verification commands, so low effort fit the scaffold.

### Exact prompt

```text
Read AGENTS.md and docs/TASKS.md (task B1, issue #2).

Create a branch "b1-scaffold". Scaffold the Next.js app in this existing folder: App Router, strict TypeScript,
Tailwind, ESLint, Vitest. Do not overwrite or delete README.md, AGENTS.md, docs/, evidence/ or scripts/explore-apis.ts
(if create-next-app refuses a non-empty folder, scaffold in a temp folder and move the files in).

- npm scripts: dev, build, start, lint, test (vitest run), typecheck (tsc --noEmit).
- Create the AGENTS.md folder layout with minimal placeholder files: src/lib/sources, src/lib/core, src/lib/notify,
  tests/ (a mirror of the src/lib structure), and keep scripts/.
- One smoke test in tests/ so `npm test` passes.
- .env.example with placeholders: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, CF_HANDLE, LC_HANDLE.
- Simple starter home page titled "PrepPulse" with the one-line pitch from README.md.
- Update the README "Run locally" section with the real commands.

Run npm run lint, npx tsc --noEmit, npm test and npm run build. All must pass.
Commit as "feat: scaffold Next.js app (B1)", push the branch, and open a PR with gh titled
"B1: Scaffold Next.js" whose body summarises the change and ends with "Closes #2".
```

**What Codex did** Set up the Next.js App Router with strict TypeScript, Tailwind, ESLint and Vitest. Added the PrepPulse starter page, a smoke test, library and test placeholders, and an environment example. Updated the local run instructions and verified lint, typecheck, tests and build.

**What I accepted/changed** Accepted the scaffold through PR #25 after the requested checks passed.

**Result** B1 [issue #2](https://github.com/Vijay-C-S/preppulse/issues/2), [PR #25](https://github.com/Vijay-C-S/preppulse/pull/25), scaffold commit [05b5609](https://github.com/Vijay-C-S/preppulse/commit/05b5609) and merge commit [5632820](https://github.com/Vijay-C-S/preppulse/commit/5632820).

![Entry 07 scaffold screenshot](screenshots/07-scaffold.png)

**Learning** A smoke test and a production build give later tasks a working baseline for the starter app.

## Entry 08

**Date** 2026-12-03

**Stage** Automate

**Surface, model, effort** Codex CLI, GPT 6.2 Sol, low for both prompts.

**Why this choice** A1 specified the workflow steps and the follow-up gave a concrete failure-and-recovery check, so low effort fit both tasks.

### Exact prompt

```text
Task A1 from docs/TASKS.md (issue #21). Read AGENTS.md first.

Create a branch a1-ci and add .github/workflows/ci.yml:
- Triggers: pull_request, and push to main.
- One job on ubuntu-latest, Node 22 (matches "engines" in package.json), npm cache via actions/setup-node.
- Steps: npm ci, npm run lint, npx tsc --noEmit, npm test, npm run build.
- Add concurrency so a new push cancels the older run on the same branch.
- Add a CI status badge at the top of README.md.

Run lint, typecheck and tests locally before committing. Commit with a
conventional message, push, and open a PR titled "A1: Add CI workflow"
whose body includes "Closes #21". Do not change anything else.
```

```text
On branch a1-ci, push a temporary commit that adds a deliberately failing
Vitest test (tests/ci-failure.test.ts). Wait for the CI run, confirm the job
fails, then push a commit that removes the test so CI is green again.
Report both run URLs.
```

**What Codex did** Added Node 22 CI with npm caching, concurrency cancellation and a README badge. Verified lint, typecheck and tests locally, then opened PR #26. Pushed a temporary failing Vitest test, confirmed GitHub Actions failed at the test step, then removed the test and confirmed the full job passed.

**What I accepted/changed** Requested a deliberate failure to verify that the workflow reported a failing test before merging. The follow-up commit removed the temporary test.

**Result** A1 [issue #21](https://github.com/Vijay-C-S/preppulse/issues/21), [PR #26](https://github.com/Vijay-C-S/preppulse/pull/26) and merge commit [1108471](https://github.com/Vijay-C-S/preppulse/commit/1108471). Commit [5e7116a](https://github.com/Vijay-C-S/preppulse/commit/5e7116a) produced a [failed CI run](https://github.com/Vijay-C-S/preppulse/actions/runs/47069044276) (red). Commit [4b4023e](https://github.com/Vijay-C-S/preppulse/commit/4b4023e) removed the test and produced a [passing CI run](https://github.com/Vijay-C-S/preppulse/actions/runs/47069314655) (green).

![Entry 08 failed CI screenshot](screenshots/08-ci-fail.png)

![Entry 08 passing CI screenshot](screenshots/08-ci.png)

**Learning** A deliberate assertion failure confirms that a test failure propagates to the job status. The recovery run verifies that the full workflow passes after cleanup.

## Entry 09

**Date** 2026-12-04

**Stage** Build

**Surface, model, effort** Codex VS Code extension, GPT 6.2 Sol, medium.

**Why this choice** The contract was specified in the architecture. Medium effort fit the work of checking that exported types and discriminated unions matched it.

### Exact prompt

```text
Task B2 from docs/TASKS.md (issue #3). Read AGENTS.md first.

Create a branch b2-contracts and add src/lib/types.ts:
- Export every type from the "Contracts" section of docs/ARCHITECTURE.md exactly as declared
  (Platform, Topic, SourceIssue, SourceResult<T>, Submission, TopicStat, WeaknessScore,
  CandidateProblem, PlanItem, PracticePlan).
- Also export a TOPICS readonly array of all 14 topics, and derive Topic from it so the
  list and the type cannot drift.
- Add the payload types described in the paragraph under that code block:
  a CF history payload (complete flag, submissions, accepted problem keys),
  an LC profile payload (aggregate topic counts kept separate from recent submissions),
  and a CF catalog payload (CandidateProblem list). Use optional fields only where the
  doc says a missing field means unknown.
- Add short TSDoc comments for the Day vs At date conventions only.

Add tests/types.test.ts using Vitest expectTypeOf/assertType to check that TOPICS has
14 entries, that each SourceResult variant narrows correctly on status, and that an
"unavailable" result has data: null. No runtime logic beyond TOPICS.

Run npm run lint, npx tsc --noEmit and npm test. Commit with a conventional message,
push, and open a PR titled "B2: Define analysis contracts" whose body includes
"Closes #3". Do not change anything else.
```

**What Codex did** Defined the analysis contracts, derived the Topic type from the 14-entry TOPICS array, and added Vitest type checks for the SourceResult variants.

**What I accepted/changed** Merged the contract definitions and type checks through PR #27.

**Result** [PR #27](https://github.com/Vijay-C-S/preppulse/pull/27) and commit [4cadf11](https://github.com/Vijay-C-S/preppulse/commit/4cadf11).

![Entry 09 analysis contracts screenshot](screenshots/09-contracts.png)

**Learning** Deriving the union from TOPICS gives the type and the runtime list one definition.

## Entry 10

**Date** 2026-12-04

**Stage** Understand

**Surface, model, effort** Codex CLI with `--search`, GPT 6.2 Astra, medium.

**Why this choice** Search supported direct source verification. Medium effort fit mapping the public discussions to the three personas and checking that each claim had evidence.

### Exact prompt

```text
Read AGENTS.md and docs/PROBLEM.md first. Create a branch u1-public-research.

Replace interviews with public discussion research. Use web search to find 8–12 real,
public posts or comments (Reddit r/leetcode, r/csMajors, r/codeforces, r/developersIndia,
Codeforces blog comments, Quora, LeetCode Discuss) from 2024 or later, where students describe:
- choosing what to practise or which topic to revisit
- avoiding or forgetting weak topics
- losing track across LeetCode and Codeforces
- trying and abandoning sheets, schedules or reminders

Rules:
- Use only posts you actually opened or saw in search results. Never invent or merge quotes.
  If you cannot verify a source, drop it.
- Keep each quote under 25 words, verbatim, with a direct link. Do not include usernames.
- Map each finding to one of the three personas in PROBLEM.md.

In docs/PROBLEM.md:
1. Rename "Interview findings" to "Public discussion evidence" and replace its table with
   columns: Source (linked platform/forum) | Date | Persona | Pain | Short quote.
2. Add a "What the evidence says" paragraph: which hypotheses were supported, which were not,
   and any pain we had not anticipated. Say plainly that this is secondary research from public
   posts, not interviews, and that the 7-day pilot is the primary validation.
3. Change "Interview questions" to say the questions will be used in pilot exit chats.
4. Fix the Codeforces limit in the v1 scope table to one request every two seconds (matches AGENTS.md).

Change nothing else. Run npm run lint, npx tsc --noEmit and npm test. Commit with a
conventional message, push, and open a PR titled "docs: public discussion research".
```

```text
Review fixes for PR #28, same branch u1-public-research:
1. The "What the evidence says" paragraph mentions a placement candidate saying interview
   prep came at the expense of their grades, but no table row supports it. Add that source
   as a row with its link and a verbatim quote, or remove the sentence.
2. Remap the r/leetcode 1f1rg1b spreadsheet row to "Final-year placement candidate" (that
   persona's workflow already includes a spreadsheet across platforms) unless the post
   shows the author is mainly a contest participant.
3. All sources are Reddit. Add 2 sources from Codeforces blog comments, LeetCode Discuss
   or Quora that fit the same rules (2024+, opened or seen in search results, verbatim quote under 25
   words, direct link, no usernames). If you cannot verify any, say so in the PR comment
   instead of adding weaker ones.
Update the paragraph to match. Change nothing else. Commit, push, and comment on PR #28
listing what changed.
```

**What Codex did** Added secondary research from public discussions to the problem brief, mapped findings to personas, and revised the synthesis and persona mapping after PR review.

**What I accepted/changed** Requested tighter support for the synthesis and a correction to the spreadsheet persona mapping. The seven-day pilot and its exit chats will provide primary research.

**Result** [PR #28](https://github.com/Vijay-C-S/preppulse/pull/28) and commits [39171dd](https://github.com/Vijay-C-S/preppulse/commit/39171dd) and [f156286](https://github.com/Vijay-C-S/preppulse/commit/f156286).

![Entry 10 public discussion research screenshot](screenshots/10-research.png)

**Learning** Public discussions can surface hypotheses for the pilot. Each synthesis claim needs a traceable source.

## Entry 11

**Date** 2026-12-05

**Stage** Build

**Surface, model, effort** Codex CLI, GPT 6.2 Sol, high.

**Why this choice** High effort fit the concurrency and timing correctness requirements. The cache must coalesce simultaneous refreshes, and the queue must serialize requests and retries while enforcing start spacing and shared cooldowns.

### Exact prompt

```text
Implement issue #4 (B3: source cache and Codeforces limiter). Create branch b3-cache-limiter from main.

Follow AGENTS.md and docs/ARCHITECTURE.md (cache table and the limiter/throttling paragraphs).

1. src/lib/sources/cache.ts: an in-process Map cache with a TTL for each entry and an injected clock (now: () => number). Concurrent misses for the same key share one in-flight refresh, and a failed refresh is never cached. When an entry has expired, the caller can still get the last good value along with its age (needed for the 7-day catalog rule and the "retain last snapshot" rule in DATA_SOURCES.md). Export the TTL constants from the architecture table as named values.
2. src/lib/sources/codeforces-limiter.ts: one module-level queue that runs Codeforces requests one at a time, with each start at least 2000 ms after the previous start. Retries go back through the same queue. On throttling, honor Retry-After when present; otherwise use exponential backoff starting at 2 s and capped at 60 s. Inject the clock/sleep so tests use fake time. Do not make any real network calls in this task.
3. tests/sources/: Vitest tests with vi.useFakeTimers covering TTL expiry, coalesced misses, failures not being cached, stale-value age, start spacing under 3+ concurrent calls, retry spacing, Retry-After, and the backoff cap.

Run npm run lint, npx tsc --noEmit and npm test; all must pass. Commit, push, and open a PR titled "B3: Source cache and Codeforces limiter" with "Closes #4" and a one-paragraph summary.
```

**What Codex did** Added a TTL cache that retains the last successful value and its age, plus a shared Codeforces queue that honors Retry-After and caps fallback backoff at 60 seconds. Fake-time tests covered cache expiry, concurrency, and throttling.

**What I accepted/changed** The PR includes a default of two retries per request. Lint, type checking, all 22 tests, and CI passed.

**Result** [PR #29](https://github.com/Vijay-C-S/preppulse/pull/29) and commit [1c913bb](https://github.com/Vijay-C-S/preppulse/commit/1c913bb).

![Entry 11 source cache and limiter screenshot](screenshots/11-cache-limiter.png)

**Learning** Fake time makes it possible to verify the order and timing of concurrent requests and retries without hitting the API.

## Entry 12

**Date** 2026-12-06

**Stage** Build

**Surface, model, effort** VS Code extension, GPT 6.2 Sol, medium. Follow-up fix used GPT 6.2 Sol, low.

**Why this choice** The profile and full history needed shared rate limiting, complete snapshot validation, and distinct failure states.

### Exact prompt

```text
Implement issue #5 (B4: Fetch Codeforces profiles and history) on a new branch b4-cf-history.\
\
Read AGENTS.md, docs/ARCHITECTURE.md (source results, cache table, recommendation rule 1) and src/lib/core/types.ts first.\
\
Scope: only src/lib/sources/codeforces.ts and tests/sources/codeforces.test.ts.\
\
Requirements:\
\- Fetch the profile with user.info and the full history with ONE user.status?handle=\<handle> request, omitting from and count. Route every request through scheduleCodeforcesRequest from codeforces-limiter.ts and cache results in sourceCache with USER_SNAPSHOT_TTL_MS.\
\- Return the typed source result from types.ts. Preserve all accepted problem keys, including problems with no tags. Distinguish a successful empty history (zero activity), an incomplete history and a stale fallback. getLastGood does not enforce max age, so check USER_SNAPSHOT_MAX_AGE_MS yourself and attach a stale issue with the snapshot age.\
\- Abort requests after 10 seconds. Map a CF "handle not found" to hiddenOrMissing. Throw CodeforcesThrottleError on HTTP 429 or "Call limit exceeded". Map other failures to upstream.\
\- Replace a complete history snapshot only after the full response is received and validated.\
\- Tests mock fetch (no real network) and use fake timers: timeout, unknown handle, rate limit, empty history, accepted keys with no tags, stale fallback inside and beyond 24 h.\
\
Run npm run lint, npx tsc --noEmit and npm test. All must pass. Commit, push, and open a PR whose body contains "Closes #5".
```

```text
On branch b4-cf-history (PR #30): an explicit Codeforces "handle ... not found" failure must map to the SourceIssue code "unknownHandle", not "hiddenOrMissing" (docs/ARCHITECTURE.md line 143, docs/DATA_SOURCES.md). Update the code and the unknown-handle test. Run lint, tsc and tests, commit and push to the same branch.
```

**What Codex did** Fetched Codeforces profiles and full submission history through the shared limiter and cache, preserving accepted keys for untagged problems. Tests covered empty and incomplete history, stale snapshots, and request failures.

**What I accepted/changed** I requested a follow-up so explicit handle lookup failures return `unknownHandle` instead of `hiddenOrMissing`. The fix updated the error classification and its test.

**Result** [PR #30](https://github.com/Vijay-C-S/preppulse/pull/30) and commits [bbabab5](https://github.com/Vijay-C-S/preppulse/commit/bbabab5) and [6619dab](https://github.com/Vijay-C-S/preppulse/commit/6619dab).

![Entry 12 Codeforces profile and history screenshot](screenshots/12-cf-history.png)

**Learning** An explicit handle lookup error and missing profile data require different result codes.

## Entry 13

**Date** 2026-12-06

**Stage** Build

**Surface, model, effort** VS Code extension, GPT 6.2 Sol, low. The rebase follow-up used GPT 6.2 Sol, medium.

**Why this choice** The initial catalog work reused the existing cache and limiter. The rebase needed to reconcile two branches that added the same files.

### Exact prompt

```text
Implement issue #6 (B5: Fetch the Codeforces problem catalog) on a new branch b5-cf-catalog from updated main.\
\
Scope: only src/lib/sources/codeforces.ts and tests/sources/codeforces.test.ts.\
\
\- Fetch problemset.problems through scheduleCodeforcesRequest and cache it in sourceCache for CF_CATALOG_TTL_MS (24 h), shared across all handles.\
\- Keep problem identity (contestId + index key), rating (may be missing) and tags.\
\- If refresh fails, return the cached catalog up to CF_CATALOG_MAX_AGE_MS (7 days) labelled with a stale issue and its age; beyond that return an upstream failure. Coalesce concurrent refreshes.\
\- Tests with mocked fetch and fake timers: fresh hit, 24 h expiry, stale fallback at 3 days, rejection after 7 days, problems without rating.\
\
Run lint, tsc and tests. Commit, push, open a PR with "Closes #6".
```

```text
PR #30 (B4) is merged into main. Rebase branch b5-cf-catalog (PR #31) onto main and resolve the conflicts so src/lib/sources/codeforces.ts contains both fetchCodeforcesUser and fetchCodeforcesCatalog, and tests/sources/codeforces.test.ts keeps every test from both branches.\
\- Share one request/timeout/throttle helper between the two functions instead of duplicating it.\
\- Return the CfCatalogPayload contract from src/lib/types.ts (CandidateProblem with topics: Topic[]), mapping tags with the same topicsByTag map B4 uses. CandidateProblem.rating is required, so leave unrated problems out of the payload and add a test for that.\
\- Keep behaviour otherwise: 24 h TTL, stale fallback up to 7 days with ageMs, keys JSON.stringify([contestId, index]).\
Run lint, tsc and tests. Force-push with --force-with-lease to b5-cf-catalog.
```

**What Codex did** Added a shared catalog with a 24-hour cache and a seven-day stale fallback. During the rebase, Codex combined both fetchers in `codeforces.ts` with one request helper and used `CfCatalogPayload` to return mapped topics and omit unrated problems.

**What I accepted/changed** I requested the shared helper and rated-only payload. Codex stopped before force-pushing because GitHub still showed PR #30 as unmerged.

**Result** [PR #31](https://github.com/Vijay-C-S/preppulse/pull/31) and commit [6d9f551](https://github.com/Vijay-C-S/preppulse/commit/6d9f551).

![Entry 13 Codeforces problem catalog screenshot](screenshots/13-cf-catalog.png)

**Learning** Rebasing overlapping source changes after the dependency PR merges keeps the catalog review focused on B5.

## Entry 14

**Date** 2026-12-07

**Stage** Build

**Surface, model, effort** Codex CLI 0.174 (headless codex exec), GPT 6.2 Sol, medium.

**Why this choice** The task ran locally because no GitHub environment was connected for a cloud task.

### Exact prompt

```text
Read AGENTS.md, docs/ARCHITECTURE.md ("Fetching, caching and failures") and docs/DATA_SOURCES.md
("LeetCode unofficial GraphQL"). Implement task B6 from docs/TASKS.md (issue #7) on a new branch
b6-lc-profile created from origin/main.

Add src/lib/sources/leetcode.ts exporting fetchLeetCodeProfile(handle) that returns
SourceResult<LcProfilePayload> (types in src/lib/types.ts; do not change them).
Follow the patterns in src/lib/sources/codeforces.ts and reuse src/lib/sources/cache.ts.

1. One POST to https://leetcode.com/graphql with matchedUser.tagProblemCounts
   (advanced/intermediate/fundamental) and recentAcSubmissionList(limit: 20). 10-second timeout
   via AbortController.
2. topicCounts: keyed by tagSlug -> problemsSolved, merged across the three groups.
3. recentSubmissions: source "lc", outcome "accepted", topics [] (B7 adds tags),
   problemKey = titleSlug, id = submission id if present else `${titleSlug}:${timestamp}`,
   submittedAt from the Unix-seconds string as ISO UTC. Skip malformed rows.
4. Read GraphQL errors even on HTTP 200 and keep partial data: if one field errors and the other
   has data, return "partial" with an issue scoped "topicCounts" or "recent".
5. Classification: an explicit "user does not exist" error -> unknownHandle (profile scope,
   unavailable, never served from stale cache). HTTP 429 -> rateLimited with retryAt from
   Retry-After when present. Abort -> timeout. Non-JSON / 403 / 5xx -> upstream.
   Missing data without an explicit signal -> hiddenOrMissing. An empty recent list alone is NOT private.
6. Cache with key `lc:user:v1:<lowercased trimmed handle>`, USER_SNAPSHOT_TTL_MS; on failure
   serve last good up to USER_SNAPSHOT_MAX_AGE_MS as "partial" with a "stale" issue.
   No Codeforces limiter for LeetCode.

Add tests/sources/leetcode.test.ts with mocked fetch (no real network): success, merged tag groups,
partial (one field error), unknown handle, 429 with and without Retry-After, timeout (fake timers),
non-JSON, empty recent list stays ok, malformed rows skipped, cache hit, stale fallback.

Only touch those two files (do not stage anything else, such as .claude/). Run npm run lint,
npx tsc --noEmit and npm test; all must pass. Commit "feat: fetch LeetCode profile activity",
push the branch and open a PR with gh whose body includes "Closes #7".
```

**What Codex did** Fetched LeetCode topic counts and recent accepted submissions in a single timed GraphQL request. The source preserves usable fields on partial errors, labels stale data, and honors Retry-After.

**What I accepted/changed** I accepted the single-request implementation and the mocked-fetch coverage for partial responses and retries. The PR reports 56 passing tests.

**Result** [PR #32](https://github.com/Vijay-C-S/preppulse/pull/32) and commit [9d410f1](https://github.com/Vijay-C-S/preppulse/commit/9d410f1).

![Entry 14 LeetCode profile activity screenshot](screenshots/14-lc-profile.png)

**Learning** GraphQL field errors can accompany usable data, so the source evaluates each field independently.

## Entry 15

**Date** 2026-12-08

**Stage** Build

**Surface, model, effort** Codex CLI, GPT 6.2 Sol, medium.

**Why this choice** The change needed to preserve profile activity while adding per-question caching and reusing LeetCode throttling.

### Exact prompt

```text
Implement B7 (issue #8) from docs/TASKS.md on a new branch b7-lc-tags. Follow AGENTS.md.

In src/lib/sources/leetcode.ts, give each recent accepted LeetCode submission its topics:
- For each distinct titleSlug in recentSubmissions, query LeetCode GraphQL
  question(titleSlug: $titleSlug) { topicTags { slug } } with the existing timeout and typed parsing.
- Cache each successful lookup through sourceCache under a versioned key such as
  lc:question:v1:<slug> with LC_PROBLEM_TOPICS_TTL_MS (seven days). Never cache a failed lookup.
- Map tag slugs to Topic using the LeetCode slugs column of the taxonomy table in
  docs/ARCHITECTURE.md (keep the map local for now, like topicsByTag in codeforces.ts; B8 moves both
  into core). Drop unmapped slugs.
- Enrich after the 15-minute profile snapshot is read, not inside refresh(), so a failed tag lookup
  is never stored in the profile snapshot and is retried on the next call.
- If a lookup fails (timeout, HTTP error, rate limit, bad JSON, null question), leave that solve's
  topics empty, keep every other solve and the topic counts, and add one SourceIssue with
  scope "tags". Do not turn an "ok" profile into "unavailable" because of tag failures.
- Look up slugs one at a time and reuse the existing rate-limit cooldown/backoff.

Add Vitest cases in tests/sources/leetcode.test.ts with mocked fetch: tags mapped (multi-tag and
alias), unmapped slugs dropped, a cache hit makes no second request, cache expiry after seven days
(fake timers), one failed lookup leaves only that solve untagged with a "tags" issue, failures are
not cached, duplicate slugs are looked up once.

Touch only those two files. Run npm run lint, npx tsc --noEmit and npm test; all must pass.
Commit, push, and open a PR titled "B7: Enrich recent LeetCode solves with tags" with "Closes #8".
```

**What Codex did** Enriched recent accepted solves with mapped topics by looking up each distinct slug after reading the profile snapshot. Successful lookups are cached for seven days, and failed lookups preserve activity and report a tags issue.

**What I accepted/changed** I accepted the enrichment and its tests for alias mapping, duplicate slugs, cache expiry, and failure handling. The PR reports 63 passing tests.

**Result** [PR #33](https://github.com/Vijay-C-S/preppulse/pull/33) and commit [ac82520](https://github.com/Vijay-C-S/preppulse/commit/ac82520).

![Entry 15 LeetCode tags enrichment screenshot](screenshots/15-lc-tags.png)

**Learning** Enriching after the profile cache read lets failed tag lookups retry on the next call while preserving the profile snapshot.

## Entry 16

**Date** 2026-12-10

**Stage** Build

**Surface, model, effort** Codex CLI, GPT 6.2 Astra, high.

**Why this choice** The shared mapping and counting rules feed every later score, so correctness mattered more than speed.

### Exact prompt

```text
Implement B8 (issue #9) from docs/TASKS.md on a new branch b8-taxonomy from main. Follow AGENTS.md and
the "Shared topic taxonomy" section of docs/ARCHITECTURE.md.

1. Create src/lib/core/topics.ts (pure, no I/O):
   - normalizeTag(tag): trim, lowercase, collapse runs of whitespace or hyphens to one space.
   - mapTags(platform, tags) -> { topics: Topic[]; unmapped: string[] }, using one alias table per
     platform that matches the ARCHITECTURE table exactly. Deduplicate topics, keep TOPICS order,
     and keep unmapped tags (deduplicated) for diagnostics.
   - cfSolvedByTopic(submissions): for each topic, the number of distinct accepted CF problemKeys
     tagged with it. A problem accepted several times counts once per topic.
   - lcSolvedByTopic(topicCounts): for each topic, the maximum count across its LC aliases (not the
     sum). Ignore unmapped slugs. Never use recentSubmissions here.
   - Both return a Record<Topic, number> with all 14 topics, zero-filled.
2. Delete the two local topicsByTag maps in src/lib/sources/codeforces.ts and leetcode.ts and use
   mapTags from core instead. Behavior must stay the same; existing source tests must pass unchanged.

Add tests/core/topics.test.ts: every alias in the table maps to its topic (table-driven), normalization
("Dynamic-Programming", "dfs  and similar"), unknown tags go to unmapped, multi-tag submissions credit
every topic, repeated accepts of one CF problem count once, failed CF submissions are not counted, LC
max across aliases (tree 5, binary-tree 8 -> trees 8), empty inputs give 14 zeros.

Touch only those files. Run npm run lint, npx tsc --noEmit and npm test; all must pass. Commit, push,
and open a PR titled "B8: Topic taxonomy and aggregation" with "Closes #9" and a one-paragraph summary.

```

**What Codex did** Centralized the documented 14-topic mapping and switched both source adapters to it. Codeforces credits each accepted problem once per mapped topic, and LeetCode takes the maximum aggregate count across aliases.

**What I accepted/changed** I accepted the shared mapping and aggregation tests. The Codeforces "binary trees" alias was dropped to match the architecture table exactly.

**Result** [PR #34](https://github.com/Vijay-C-S/preppulse/pull/34) and commit [2d97a79](https://github.com/Vijay-C-S/preppulse/commit/2d97a79).

![Entry 16 topic taxonomy and aggregation screenshot](screenshots/16-taxonomy.png)

**Learning** Codeforces problem IDs support deduplication per topic. Taking the maximum across LeetCode aliases avoids adding counts that may overlap.

## Entry 17

**Date** 2026-12-10

**Stage** Build

**Surface, model, effort** Codex CLI, GPT 6.2 Astra, high.

**Why this choice** Weighted scoring with missing-signal renormalization and UTC day boundaries is easy to get subtly wrong.

### Exact prompt

```text
Implement B9 (issue #10) from docs/TASKS.md on a new branch b9-weakness from main. Follow AGENTS.md and
the "Weakness scoring" section of docs/ARCHITECTURE.md exactly.

Create src/lib/core/weakness.ts (pure, no I/O, no Date.now()):
  scoreTopics(input: {
    stats: TopicStat[];            // one per topic, all 14
    now: string;                   // ISO 8601 UTC analysis instant
    cfHistoryComplete: boolean;    // false -> omit the failure term for every topic
    observedTaggedJudged: number;  // distinct tagged, judged submissions across both platforms
  }): WeaknessScore[]

- Count sources: cfSolved / lcSolved of null means that source is unusable and is dropped for every
  topic. S = sum of the usable counts for the topic; A = mean of S across all 14 topics.
  Deficit D = max(0, 1 - S/A); null when no count source is usable or A = 0.
- Recency R = min(1, UTC calendar days from lastSolveDay to the day of now / 14); null when
  lastSolveDay is null. A lastSolveDay after now counts as 0 days.
- Failure F = cfFailed / cfJudged; null when cfJudged is 0 or cfHistoryComplete is false.
- Weights 0.45 / 0.35 / 0.20. score = 100 * sum(weight * term) / sum(weights of non-null terms),
  full precision (no rounding); null when every term is null.
- confidence = "low" when observedTaggedJudged < 5, else "normal".
- Return results in TOPICS order. Leave ranking and the starter topic order to B11.

Add tests/core/weakness.test.ts:
- the worked example from ARCHITECTURE (LC unavailable, A = 4, DP S = 2, last solve 7 days ago,
  3 of 5 judged failed) scores 52 (toBeCloseTo);
- the LC-only variant (D = 0.5, R = 0.5, no failure) scores 50;
- untagged recent data leaves only D; all terms null -> score null;
- A = 0 omits D; recency caps at 1 after 14+ days and is 0 for a future day;
- incomplete CF history omits F; cfJudged 0 omits F;
- UTC day boundaries (a solve at 23:59 UTC vs now at 00:01 UTC the next day = 1 day);
- confidence low at 4 and normal at 5.

Touch only those two files. Run npm run lint, npx tsc --noEmit and npm test; all must pass. Commit,
push, and open a PR titled "B9: Weakness scoring" with "Closes #10" and a one-paragraph summary.

```

**What Codex did** Implemented a pure scorer that combines solved deficit, UTC solve recency, and Codeforces failure rate using the available weights. It returns scores in canonical topic order and labels confidence from observed tagged, judged submissions.

**What I accepted/changed** I accepted the scorer and tests that reproduce the documented worked examples (52 and 50) and cover missing signals, UTC boundaries, and the confidence threshold.

**Result** [PR #35](https://github.com/Vijay-C-S/preppulse/pull/35) and commit [d5b05a5](https://github.com/Vijay-C-S/preppulse/commit/d5b05a5).

![Entry 17 weakness scoring screenshot](screenshots/17-weakness.png)

**Learning** Renormalizing by the weights of available signals keeps partial data from depressing the score. Calendar-day subtraction counts a UTC midnight crossing even when only two minutes elapse.

## Entry 18

**Date** 2026-12-11

**Stage** Build

**Surface, model, effort** Codex CLI, GPT 6.2 Astra, high.

**Why this choice** B10 needed careful reasoning about how daily outcomes move a topic through the review intervals.

### Exact prompt

```text
Implement B10 (issue #11) on a new branch b10-reviews off an up-to-date main. Read AGENTS.md and the
"Topic reviews" section of docs/ARCHITECTURE.md first; follow it exactly.

Add src/lib/core/reviews.ts exporting
  reviewSchedule({ submissions, now }: { submissions: readonly Submission[]; now: string }): Record<Topic, string | null>
returning each topic's next review day as a UTC "YYYY-MM-DD" string, or null if the topic was never observed.
All 14 topics must be present. Pure function: no I/O, no Date.now(); use `now` only to drop future events.

Rules:
- Bucket events per topic by UTC calendar day. A submission counts for every topic in its topics array.
- Per day and topic: any accepted submission (CF or LC) => success day. Otherwise a CF "failed" submission
  => failure day. "unclassified" outcomes and LC non-accepts produce no event. Events after `now` are ignored.
- First success: due = day + 1. Success on/after due: advance interval 1 -> 3 -> 7 -> 14 (cap 14),
  due = success day + interval. At most one advance per day. Success before due: due unchanged.
- Failure-only day: reset the progression, due = day + 1; the next success restarts at the 1-day interval.
- Missing days never advance anything; with no further attempt the topic stays due (due may be in the past).

Add tests/core/reviews.test.ts covering: the ARCH example (successes Dec 1, 2, 5 -> due Dec 2, 5, 12;
then failure-only Dec 8 -> due Dec 9), same-day accept + fail (accept wins), several accepts on one day
count once, early solve keeps due date, reset then success restarts at 1 day, cap at 14 after many on-time
successes, future events ignored, UTC day boundary (23:59Z vs 00:01Z), multi-topic submissions, unsorted
input, unobserved topics null, empty input -> 14 nulls.

Touch only those two files. Run npm run lint, npx tsc --noEmit and npm test; all must pass. Commit, push,
and open a PR titled "B10: Topic reviews" with "Closes #11" and a one-paragraph summary.Implement B10 (issue #11) on a new branch b10-reviews off an up-to-date main. Read AGENTS.md and the
"Topic reviews" section of docs/ARCHITECTURE.md first; follow it exactly.

Add src/lib/core/reviews.ts exporting
  reviewSchedule({ submissions, now }: { submissions: readonly Submission[]; now: string }): Record<Topic, string | null>
returning each topic's next review day as a UTC "YYYY-MM-DD" string, or null if the topic was never observed.
All 14 topics must be present. Pure function: no I/O, no Date.now(); use `now` only to drop future events.

Rules:
- Bucket events per topic by UTC calendar day. A submission counts for every topic in its topics array.
- Per day and topic: any accepted submission (CF or LC) => success day. Otherwise a CF "failed" submission
  => failure day. "unclassified" outcomes and LC non-accepts produce no event. Events after `now` are ignored.
- First success: due = day + 1. Success on/after due: advance interval 1 -> 3 -> 7 -> 14 (cap 14),
  due = success day + interval. At most one advance per day. Success before due: due unchanged.
- Failure-only day: reset the progression, due = day + 1; the next success restarts at the 1-day interval.
- Missing days never advance anything; with no further attempt the topic stays due (due may be in the past).

Add tests/core/reviews.test.ts covering: the ARCH example (successes Dec 1, 2, 5 -> due Dec 2, 5, 12;
then failure-only Dec 8 -> due Dec 9), same-day accept + fail (accept wins), several accepts on one day
count once, early solve keeps due date, reset then success restarts at 1 day, cap at 14 after many on-time
successes, future events ignored, UTC day boundary (23:59Z vs 00:01Z), multi-topic submissions, unsorted
input, unobserved topics null, empty input -> 14 nulls.

Touch only those two files. Run npm run lint, npx tsc --noEmit and npm test; all must pass. Commit, push,
and open a PR titled "B10: Topic reviews" with "Closes #11" and a one-paragraph summary.
```

**What Codex did** Implemented a pure UTC scheduler for all 14 topics. On-time or late solves advance through 1-, 3-, 7-, and 14-day intervals, and a Codeforces failure-only day resets the progression.

**What I accepted/changed** I accepted the scheduler and tests for the architecture example, early and late solves, same-day precedence, and UTC boundaries.

**Result** [PR #36](https://github.com/Vijay-C-S/preppulse/pull/36) and commit [2989b98](https://github.com/Vijay-C-S/preppulse/commit/2989b98).

![Entry 18 topic reviews screenshot](screenshots/18-reviews.png)

**Learning** Collapsing submissions to one outcome per topic per UTC day lets an acceptance win and prevents multiple same-day solves from advancing the interval twice.

## Entry 19

**Date** 2026-12-13

**Stage** Build

**Surface, model, effort** Codex CLI, GPT 6.2 Astra, high.

**Why this choice** B11 combines due dates, cold-start ranking, rating bands, and deterministic selection across overlapping topics.

### Exact prompt

```text
Implement B11 (issue #12) on a new branch b11-plan off an up-to-date main. Read AGENTS.md and the
"Selecting the daily practice plan" and "Cold start" sections of docs/ARCHITECTURE.md first; follow them exactly.

Add src/lib/core/plan.ts exporting
  selectPlan(input: {
    planDay: string;                       // UTC "YYYY-MM-DD"
    stats: readonly TopicStat[];           // nextReviewDay comes from here
    scores: readonly WeaknessScore[];
    cfRating: number | null;               // CF user rating, null if unrated or no profile
    cfHistory: { complete: boolean; stale: boolean; acceptedProblemKeys: ReadonlySet<string> } | null; // null = no CF handle or unavailable
    catalog: readonly CandidateProblem[] | null;                  // null = catalog unavailable
  }): Pick<PracticePlan, "items" | "status" | "explanation">
Pure: no I/O, no Date.now(), no Math.random().

Rules:
1. Prerequisites: if cfHistory is null, incomplete or stale, or catalog is null, return status "progressOnly",
   no items, and an explanation naming what is needed (a CF handle, a complete fresh CF history, or the catalog).
2. Eligible candidates: deduplicate the catalog by key; keep problems whose key parses as a JSON
   [integer contestId, string index], with a non-empty url and at least one topic; drop every key in
   acceptedProblemKeys before any ranking.
3. Target rating: cfRating, else the median catalog rating of accepted keys found in the catalog (even count:
   mean of the two middle values, rounded), else 800.
4. Topic order: due topics first (nextReviewDay <= planDay), oldest due day first; then descending weakness
   score (null last); then topic ID by ordinal string comparison. Cold start (any score has confidence "low"):
   keep due priority, but order the rest by the starter order implementation, math, sorting, then the
   remaining topics by ID.
5. Rounds: band 1 is |rating - target| <= 200 (inclusive). Visit topics in order; each topic takes its best
   unselected eligible problem tagged with it, at most one per round, until 5 items or a round adds nothing.
   Within a topic: smallest |rating - target|, then lower rating, then numeric contestId, then ordinal index.
   The visiting topic becomes the item's primaryTopic; at most 2 items per primaryTopic; a global selected-key
   set across rounds and bands. If band 1 yields fewer than 3 items, widen once to <= 400, keep existing picks,
   and fill the remaining slots by the same rules.
6. Status: 3-5 items -> "ready". Fewer than 3 -> "short" with the real count and an explanation of the limit
   (for example, only 2 unsolved problems within ±400 of 1400).
7. reason: exactly one sentence per item, from the input only. Due: "DP is due today" / "DP has been due since
   2026-12-09"; otherwise its weakness score; cold start says "starter practice". Add the problem rating and the
   target rating. Use a small readable topic label map inside plan.ts.

Add tests/core/plan.test.ts with fixed inputs covering: each progressOnly cause; solved problems filtered;
duplicate catalog keys; exact boundaries (diff 200 in band 1, 201 only after widening, 400 in, 401 never);
widening keeps band-1 picks; target fallbacks (CF rating, median odd and even, 800); due ordering and
weakness ties (null last, ID tie-break); cold-start starter order; within-topic tie-breaks incl. contestId
numeric (2 < 10) and index ordinal; multi-tag problem picked once with the visiting topic as primary; the
two-per-topic cap; ready with 5, short with 2 and 0; one non-empty sentence per item; a shuffled catalog gives
an identical plan.

Touch only those two files. Run npm run lint, npx tsc --noEmit and npm test; all must pass. Commit, push,
and open a PR titled "B11: Daily practice selection" with "Closes #12" and a one-paragraph summary.
```

**What Codex did** Built a selector for up to five unsolved Codeforces problems, using review dates, weakness scores, and a starter topic order when confidence is low. It explains each pick and reports when the plan is short or progress-only.

**What I accepted/changed** I accepted the selector and fixed-input tests for rating boundaries, solved exclusions, topic caps, and stable ordering with a shuffled catalog.

**Result** [PR #37](https://github.com/Vijay-C-S/preppulse/pull/37) and commit [b8b6038](https://github.com/Vijay-C-S/preppulse/commit/b8b6038).

![Entry 19 daily practice selection screenshot](screenshots/19-plan.png)

**Learning** Widening the rating band only when fewer than three problems fit keeps a usable plan near the target rating. Stable tie-breakers keep catalog order from changing the result.

## Entry 20

**Date** 2026-12-14

**Stage** Build

**Surface, model, effort** Codex CLI, GPT 6.2 Sol, medium.

**Why this choice** B12 connects the existing source adapters and core functions through a shared analysis entry point.

### Exact prompt

```text
Implement B12 (issue #13) on a new branch b12-analyze off an up-to-date main. Read AGENTS.md and the
"Clock and test boundary" section and the system overview of docs/ARCHITECTURE.md first.

Add src/lib/analyze.ts exporting
  analyze({ cfHandle, lcHandle, asOf }, deps = defaultDeps): Promise<AnalysisResult>
where deps = { fetchCodeforcesUser, fetchCodeforcesCatalog, fetchLeetCodeProfile } (the real adapters by
default, injectable for tests). asOf is the caller's single ISO instant; never call Date.now() here.
Define and export AnalysisResult in analyze.ts: PracticePlan & { asOf: string; sources: { cf: SourceSummary; lc: SourceSummary } },
where SourceSummary = { status: "ok" | "partial" | "unavailable" | "notConfigured"; fetchedAt: string | null; issues: SourceIssue[] }.

Behavior:
- Trimmed empty or missing handle = not configured (no fetch). Throw if neither handle is given.
- Run the CF user, CF catalog (only with a CF handle) and LC profile fetches concurrently. If an adapter
  throws, turn it into "unavailable" with an upstream issue so the other platform still works.
- planDay = UTC date of asOf. Merge CF history submissions and LC recentSubmissions, dedupe by source + id,
  drop events after asOf.
- Build 14 TopicStats in TOPICS order: cfSolved = cfSolvedByTopic when CF history is present (ok or stale),
  else null; lcSolved = lcSolvedByTopic(topicCounts) when present, else null; cfJudged/cfFailed count CF
  accepted+failed / failed submissions per topic; lastSolveDay = latest UTC day of an accepted tagged
  submission on either platform; nextReviewDay from reviewSchedule.
- scoreTopics with cfHistoryComplete = history.complete and observedTaggedJudged = distinct submissions with
  topics and outcome accepted or failed, across both platforms.
- selectPlan with cfRating = profile rating or null; cfHistory = null when no handle or no history, with
  stale = true when the CF result has a history "stale" issue; catalog = catalog problems (a stale catalog
  still counts) or null.
- Return the PracticePlan fields plus asOf and both source summaries.

Add tests/analyze.test.ts with fake adapters only (no network): both sources ok -> ready plan; CF unavailable
-> LC progress shown and progressOnly asking for CF; LC unavailable -> CF plan still produced; LC-only;
stale CF history -> counts shown but progressOnly; stale catalog still plans; adapter that throws; neither
handle throws; dedupe across repeated submissions; events after asOf ignored; planDay at a UTC midnight
boundary; the same inputs give the same result.

Touch only those two files. Run npm run lint, npx tsc --noEmit and npm test; all must pass. Commit, push,
and open a PR titled "B12: Compose shared analysis" with "Closes #13" and a one-paragraph summary.
```

**What Codex did** Composed the source snapshots, topic stats, scores, reviews, and practice plan around one analysis instant. Tests use fake adapters to cover partial sources, stale data, and the UTC cutoff.

**What I accepted/changed** I cut `b12-analyze` from main before B11 was merged, so TypeScript could not find `./core/plan` on that branch. I merged #37, rebased `b12-analyze` onto main, re-ran lint, TypeScript, and tests, and opened PR #38.

**Result** [PR #38](https://github.com/Vijay-C-S/preppulse/pull/38) and commit [6026ba4](https://github.com/Vijay-C-S/preppulse/commit/6026ba4).

![Entry 20 shared analysis screenshot](screenshots/20-analyze.png)

**Learning** Merge a dependency PR before branching the task that imports it.

## Entry 21

**Date** 2026-12-16

**Stage** Build

**Surface, model, effort** Codex CLI, GPT 6.2 Sol, low.

**Why this choice** B13 is a thin HTTP wrapper around the shared analyzer.

### Exact prompt

```text
Implement B13 (issue #14) on a new branch b13-route off an up-to-date main. Read AGENTS.md and the
"Components and request flow" section of docs/ARCHITECTURE.md first.

Add src/app/api/analyze/route.ts with a POST handler:
- Body is JSON { cfHandle?: string, lcHandle?: string }. Invalid JSON, a non-object body, or a handle that is
  present but not a string -> HTTP 400 with { error: string }. Trim both; empty after trimming = not given.
  Neither handle -> 400. Reject handles longer than 64 chars or with characters outside [A-Za-z0-9_.-] -> 400.
- Take one instant (new Date().toISOString()) in the handler only and pass it as asOf to analyze from
  src/lib/analyze.ts. Return 200 with the AnalysisResult as JSON. Make sure nothing in the response is a
  Set or Map (convert if needed) so the JSON is complete.
- If analyze throws unexpectedly -> 502 with { error } and no stack trace.
- Export `export const dynamic = "force-dynamic"` so Vercel never caches it.

Add tests/app/analyze-route.test.ts that mocks src/lib/analyze (no network): valid both handles -> 200 and
analyze called once with trimmed handles and an ISO asOf; LC-only; whitespace-only both -> 400; invalid JSON
-> 400; non-string handle -> 400; bad characters / too long -> 400; analyze throws -> 502.

Run npm run lint, npx tsc --noEmit and npm test; all must pass. Commit, push, and open a PR titled
"B13: Expose the analysis route" with "Closes #14" and a one-paragraph summary.
```

**What Codex did** Added a dynamic `POST /api/analyze` route that trims and validates handles, calls the analyzer with one UTC timestamp, and returns its result. Invalid requests get a 400 and unexpected analysis failures get a generic 502.

**What I accepted/changed** I accepted the route and mocked tests for normalized handles, invalid input, and analyzer failures.

**Result** [PR #39](https://github.com/Vijay-C-S/preppulse/pull/39) and commit [2ef17aa](https://github.com/Vijay-C-S/preppulse/commit/2ef17aa).

![Entry 21 analysis route screenshot](screenshots/21-route.png)

**Learning** Mocking the analyzer lets route tests verify HTTP behavior and argument forwarding without live upstream calls.

## Entry 22

**Date** 2026-12-16

**Stage** Build

**Surface, model, effort** Codex CLI, GPT 6.2 Sol, medium.

**Why this choice** I combined B14 and B15 in one PR to recover schedule because the handle form and results share the same dashboard.

### Exact prompt

```text
Implement B14 and B15 (issues #15 and #16) together on a new branch b14-ui off an up-to-date main. Read
AGENTS.md, the B14/B15 entries in docs/TASKS.md, and the "Components and request flow" and "Selecting the
daily practice plan" sections of docs/ARCHITECTURE.md first. Keep the existing dark slate/teal look.

Make src/app/page.tsx render a client component (src/app/components/) that:
- Has Codeforces and LeetCode handle inputs, saved to and restored from localStorage key "preppulse.handles"
  (ignore unreadable or malformed stored values). Submit POSTs { cfHandle, lcHandle } to /api/analyze;
  disable the button and show a loading state while waiting; show the route's { error } for 400/502 and a
  generic message for network failure.
- Shows one status line per source (ok / partial / unavailable / not configured) with its issues in plain
  words and the snapshot age from fetchedAt relative to the result's asOf (e.g. "updated 3 h ago").
- Shows topic progress for all 14 topics: CF solved, LC solved ("—" when null), weakness score with a
  "low confidence" label when confidence is low, and next review day when set.
- Shows the daily plan: for each item a link to problem.url (new tab, rel="noopener noreferrer"), problem
  name, rating, topics, primary topic and the reason. For status "short" or "progressOnly", show the plan's
  explanation prominently instead of hiding it.
Accessible: labelled inputs, buttons with text, aria-live on loading/error. Works on a phone width.

Put the pure logic (parse/serialize stored handles, snapshot age text, source status text, issue text,
score formatting) in src/app/components/view.ts and test it in tests/app/view.test.ts, including malformed
localStorage values, null fetchedAt, minutes/hours/days boundaries and every source status. No network in tests.

Run npm run lint, npx tsc --noEmit, npm test and npm run build; all must pass. Commit, push, and open one PR
titled "B14-B15: Handle form, progress and daily plan UI" with "Closes #15" and "Closes #16" and a
one-paragraph summary.
```

**What Codex did** Built the dashboard with browser-saved handles, source status and snapshot age, progress across all 14 topics, and daily practice recommendations. Added network-free tests for saved handles and display formatting.

**What I accepted/changed** I accepted the combined dashboard, ran the production build, and opened the app in a desktop browser. Codex reported that it had not tested the layout in a phone browser.

**Result** [PR #40](https://github.com/Vijay-C-S/preppulse/pull/40) and commit [5230a23](https://github.com/Vijay-C-S/preppulse/commit/5230a23).

![Entry 22 dashboard Codex report screenshot](screenshots/22-ui-codex.png)

![Entry 22 dashboard build screenshot](screenshots/23-ui-build.png)

![Entry 22 dashboard app screenshot](screenshots/24-ui-app.png)

**Learning** Build output and formatting tests leave responsive layout to be checked in a browser at phone width.

## Entry 23

**Date** 2026-12-21

**Stage** Deploy

**Surface, model, effort** Codex CLI, GPT 6.2 Sol, low (smoke test + README only).

**Why this choice** I imported the repository in the Vercel dashboard before the prompt using the default Next.js preset with no environment variables. D1 needed production smoke tests and a README update.

### Exact prompt

```text
Branch d1-deploy from an up-to-date main. PrepPulse is now deployed on Vercel at https://preppulse-orcin-ten.vercel.app.

Smoke-test the deployment with curl and report the raw results:
1. GET / returns 200 and the HTML contains "PrepPulse".
2. POST /api/analyze with {"cfHandle":"tourist","lcHandle":"lee215"} returns 200; report each source's
   status, the plan status and the number of plan items, and the response time.
3. POST /api/analyze with invalid JSON returns 400.
4. POST /api/analyze with an unknown Codeforces handle returns 200 with that source marked unknownHandle.
Check src/app/api/analyze/route.ts for the exact request field names before calling it.

If any check fails, stop and report the failure with the response body. Do not change code.

If all pass, update README.md only: replace the "Live demo" placeholder with the URL and mark Deploy as
done in the lifecycle table. Run npm run lint, npx tsc --noEmit and npm test. Commit "docs: record
Vercel deployment", push, and open a PR titled "D1: Deploy to Vercel" with "Closes #20" and the
smoke-test results in the description.
```

**What Codex did** Codex smoke-tested the live Vercel deployment with curl, added the live link to the README, and marked Deploy as done.

**What I accepted/changed** I accepted the README update and the four production results recorded in PR #41.

**Result** [PR #41](https://github.com/Vijay-C-S/preppulse/pull/41) and commit [e4f3cca](https://github.com/Vijay-C-S/preppulse/commit/e4f3cca).

| Request | HTTP | curl time_total | Observed result |
| --- | --- | --- | --- |
| `GET /` | 200 | 1.002767 s | HTML contains `PrepPulse`. |
| `POST /api/analyze` with `{"cfHandle":"tourist","lcHandle":"lee215"}` | 200 | 6.324962 s | Codeforces `ok`, LeetCode `ok`, plan `ready`, 5 items. |
| `POST /api/analyze` with malformed JSON (`{`) | 400 | 0.390098 s | `{"error":"Body must be valid JSON."}` |
| `POST /api/analyze` with `{"cfHandle":"NoSuchCF_72d9480a"}` | 200 | 0.504223 s | Codeforces `{"status":"unavailable","fetchedAt":null,"issues":[{"scope":"profile","code":"unknownHandle"}]}` |

![Entry 23 Vercel smoke test screenshot](screenshots/25-vercel.png)

**Learning** Checking the response body as well as the HTTP status verified that an unknown handle was reported as unavailable inside a successful response.

## Entry 24

**Date** 2026-12-22

**Stage** Automate

**Surface, model, effort** Codex CLI, GPT 6.2 Sol, medium.

**Why this choice** I combined A2 and A3 in one PR because the daily digest CLI calls the Telegram notifier and both can be tested together.

### Exact prompt

```text
Branch a2-digest from an up-to-date main. Implement issues #22 (Telegram notifier) and #23 (daily digest
CLI) in one PR. Read docs/ARCHITECTURE.md ("Components and request flow" and "Fetching, caching and
failures") and src/lib/analyze.ts first.

1. src/lib/notify/telegram.ts
   - formatDigest(result: AnalysisResult): string. Pure. Plain text (no parse_mode), under Telegram's
     4096-character limit. Header with the plan day. If status is "ready" or "short": one numbered line
     per item with the problem name, rating, Codeforces link and its reason. Otherwise the plan
     explanation. Always end with one line per configured source: its status and, if not ok, its issue
     codes. Skip notConfigured sources.
   - sendTelegram({ token, chatId, text }, fetchImpl = fetch): Promise<"accepted" | "rejected" |
     "unconfirmed">. POST https://api.telegram.org/bot<token>/sendMessage with a 10-second timeout
     (AbortSignal.timeout). "accepted" only for HTTP 200 with JSON ok: true; "rejected" for any
     response with ok: false or a 4xx/5xx status; "unconfirmed" for a timeout, network error or
     unparseable body (never retry, to avoid a duplicate message). Never include the token or chat
     id in thrown errors or return values.
2. scripts/daily-digest.ts
   - export async function runDigest(env, deps = { analyze, sendTelegram, now: () => new Date() })
     returning an exit code. Read CF_HANDLE, LC_HANDLE, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID from env.
     Missing Telegram config or both handles missing -> log which variable names are missing and
     return 2 without calling analyze. Take one instant (now().toISOString()), call analyze once,
     format, send once. Log one redacted line: plan day, plan status, item count, each source's
     status, delivery result. Return 0 for accepted, 1 otherwise.
   - When run directly, call runDigest(process.env) and set process.exitCode.
   - Add tsx as a devDependency and an npm script "digest": "tsx scripts/daily-digest.ts".
3. Tests (Vitest, mocked fetch and deps, no network):
   tests/notify/telegram.test.ts: ready plan with links and reasons, progressOnly shows explanation,
   partial and unavailable sources list issue codes, notConfigured skipped, length under 4096;
   accepted / ok:false / HTTP 500 / timeout / bad JSON; token and chat id never appear in a returned
   value or error message.
   tests/scripts/daily-digest.test.ts: missing config returns 2 without analyze; one analyze and one
   send with one asOf; exit 0 on accepted, 1 on rejected and unconfirmed; logs never contain the
   token or chat id.
4. Keep .env.example as placeholders only (it already lists the four variables; fix it if not).

Touch only these files plus package.json and package-lock.json. Run npm run lint, npx tsc --noEmit and
npm test; all must pass. Commit, push and open a PR titled "A2-A3: Telegram notifier and daily digest"
with "Closes #22" and "Closes #23" and a one-paragraph summary.
```

**What Codex did** Codex added a plain-text Telegram formatter and an `npm run digest` CLI that reuses shared analysis, attempts delivery once with a ten-second timeout, and reports the outcome through redacted logs and exit codes. Mocked tests covered formatting, configuration, delivery outcomes, and credential redaction.

**What I accepted/changed** I accepted the combined PR and verified Telegram delivery with a live local run.

**Result** [PR #42](https://github.com/Vijay-C-S/preppulse/pull/42) and commit [69c1ccb](https://github.com/Vijay-C-S/preppulse/commit/69c1ccb). The live local run returned `planDay=2026-12-22 status=ready items=5 cf=ok lc=ok delivery=accepted` and exited with code 0.

![Entry 24 live local digest run screenshot](screenshots/26-digest.png)

**Learning** A redacted status line and exit code make it possible to confirm delivery without exposing Telegram credentials.

## Entry 25

**Date** 2026-12-22

**Stage** Automate

**Surface, model, effort** Codex CLI, GPT 6.2 Sol, low.

**Why this choice** A4 reused the existing digest CLI and needed a GitHub Actions workflow plus README instructions for setup and manual runs.

### Exact prompt

```text
Branch a4-schedule from an up-to-date main. Implement issue #24.

Add .github/workflows/daily-digest.yml:
- on: schedule once a day at 02:30 UTC (08:00 IST) and workflow_dispatch.
- permissions: contents: read. concurrency: group daily-digest, cancel-in-progress: false.
- One job, ubuntu-latest, timeout-minutes 10: checkout, setup-node 22 with npm cache, npm ci,
  npm run digest. Map the four secrets (TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, CF_HANDLE, LC_HANDLE)
  into the env of that step only.
Add a "Daily digest" section to README.md: what it sends, the four secrets to set, how to run it
manually (Actions tab -> Daily digest -> Run workflow, or gh workflow run daily-digest.yml), and mark
Automate as done in the lifecycle table.

Touch only those two files. Run npm run lint, npx tsc --noEmit and npm test. Commit, push and open a PR
titled "A4: Schedule the daily digest" with "Closes #24". After it is merged I will trigger it manually.
```

**What Codex did** Codex added a workflow scheduled for 02:30 UTC (08:00 IST) with manual dispatch, read-only contents permission, and a concurrency group. It wired repository secrets into the digest step and documented setup and manual runs in the README.

**What I accepted/changed** I accepted the workflow and verified it with the first manual run after it landed on main.

**Result** [PR #43](https://github.com/Vijay-C-S/preppulse/pull/43) and commit [91de351](https://github.com/Vijay-C-S/preppulse/commit/91de351). The first manual run succeeded in 40 s with `delivery=accepted`. [Actions run 50953753596](https://github.com/Vijay-C-S/preppulse/actions/runs/50953753596)

![Entry 25 first manual digest workflow run screenshot](screenshots/27-digest-action.png)

**Learning** Manual dispatch verified that the workflow could read the configured secrets and deliver the digest before the next scheduled run.

## Entry 26

**Date** 2026-12-23

**Stage** Test

**Surface, model, effort** Codex CLI (interactive), GPT 6.2 Astra, high.

**Why this choice** T1 and T2 needed reasoning about coverage gaps and how the source adapters, cache, limiter, and planner behave together.

### Exact prompt

```text
Branch t1-tests from an up-to-date main. Implement issues #17 and #18 in one PR.

T1, coverage (#17)
- Add @vitest/coverage-v8 matching the installed Vitest major and minor version, and an npm script
  "test:coverage": "vitest run --coverage". Configure v8 coverage for src/lib/**/*.ts with a text report.
  Set thresholds for src/lib/core/**: 100 lines and functions, 95 branches.
- Run it and inspect every function in src/lib/core. Line coverage there is already 100%, so do not add
  tests that only repeat covered lines. Look for behaviour that is executed but not asserted: UTC date
  boundaries (including a leap day and year end), missing data, and deterministic ties. Add tests with
  fixed fixtures only where you find a real gap. Also cover the untested error branches in
  src/lib/sources: malformed catalog, malformed LeetCode recent activity, and failed tag lookup.

T2, scenarios (#18)
- Add tests/scenarios/analysis.test.ts. Call the real analyze() with its default dependencies and mock
  only global fetch, so adapters, cache, limiter and core all run together. Use fake timers and reset
  modules between tests, because the cache and limiter are module-level. No real network or waiting.
- Cover: CF only, LC only, both, cold start (a CF handle with zero submissions), Codeforces throttled
  through all retries, and LeetCode throttled.
- Fresh complete history: no planned problem key is among the solved keys, there are no duplicates, and
  no primary topic appears more than twice.
- Stale history (first fetch succeeds, the snapshot expires, the refresh fails) and incomplete history
  (one malformed row): status is progressOnly with zero items, and usable progress is still returned.

If a test exposes a product bug, do not change src/. Leave that test out, and describe the bug with
reproduction steps in the PR so I can fix it separately. Run npm run lint, npx tsc --noEmit, npm test
and npm run test:coverage; all must pass. Commit, push and open a PR titled
"T1-T2: Core coverage and analysis scenarios" with "Closes #17" and "Closes #18", the coverage table
and a one-paragraph summary.
```

**What Codex did** Codex added core coverage thresholds and 17 tests covering edge cases, source failures, and full analysis scenarios with mocked fetch.

**What I accepted/changed** I accepted the combined coverage and scenario tests in PR #44.

**Result** [PR #44](https://github.com/Vijay-C-S/preppulse/pull/44) and commit [d738d49](https://github.com/Vijay-C-S/preppulse/commit/d738d49). All 272 tests passed. Core coverage reached 100% for lines and functions and 99.33% for branches.

![Entry 26 coverage and test results screenshot](screenshots/28-tests.png)

**Learning** Coverage thresholds measure which code ran. Scenario assertions check what the full analysis returned under source failures.

## Entry 27

**Date** 2026-12-23

**Stage** Review

**Surface, model, effort** (a) Codex code review in GitHub. (b) Headless `codex exec`, GPT 6.2 Astra, high, read-only.

**Why this choice** The GitHub review checked the PR. The read-only review checked failure handling, secrets, core purity, and accessibility across the app.

### Exact prompt (a)

```text
@codex review this PR for correctness, error handling, and tests that could pass while the behaviour is wrong
```

### Exact prompt (b)

```text
Review the analysis route, source cache, Codeforces limiter, LeetCode adapter, digest and dashboard
against docs/ARCHITECTURE.md and AGENTS.md. Do not change any file.
Check: failure handling and what the UI shows when one source is unavailable, repeated or unbounded
upstream calls (the cache is in-process and Vercel may run several instances), secrets handling, purity
of src/lib/core, and accessibility. For each finding give severity, file and line, reproduction steps
and a suggested fix. Say whether any finding blocks the live deployment. Do not pad the list.
```

**What Codex did** The GitHub review reported no major issues on [PR #44](https://github.com/Vijay-C-S/preppulse/pull/44). The same review ran on [PR #45](https://github.com/Vijay-C-S/preppulse/pull/45), [PR #46](https://github.com/Vijay-C-S/preppulse/pull/46), and [PR #47](https://github.com/Vijay-C-S/preppulse/pull/47) with no major issues. The read-only review reported eight findings and a separate credential ownership note.

**What I accepted/changed** Codex suggested holding the deployment. It stayed live because both high-severity findings only occur when a platform is slow or throttled, and both were fixed the same day.

**Result** The read-only review findings and their outcomes were recorded as follows.

| Finding | Severity | Outcome |
| --- | --- | --- |
| Codeforces cooldown can delay queued analyses | High | Fixed in [#45](https://github.com/Vijay-C-S/preppulse/pull/45) |
| Sequential LeetCode tag lookups can delay a ready Codeforces plan | High | Fixed in [#45](https://github.com/Vijay-C-S/preppulse/pull/45) |
| Cache entries are retained and failed refreshes have no retry delay | Medium | Known limit |
| Incomplete LeetCode counts can appear as zero and affect scoring | Medium | Fixed in [#47](https://github.com/Vijay-C-S/preppulse/pull/47) |
| Ambiguous Telegram gateway errors are reported as definite rejections | Medium | Fixed in [#47](https://github.com/Vijay-C-S/preppulse/pull/47) |
| The dashboard does not announce completed analysis to screen readers | Medium | Fixed in [#47](https://github.com/Vijay-C-S/preppulse/pull/47) |
| The dashboard omits the age of a stale Codeforces catalog | Low | Known limit |
| A zero-item digest omits the plan explanation | Low | Fixed in [#47](https://github.com/Vijay-C-S/preppulse/pull/47) |

The separate low-severity credential ownership note remains a known limit. The CLI reads the Telegram credentials and passes them to the notifier, while the architecture assigns that responsibility to the notifier.

![Entry 27 GitHub Codex review screenshot](screenshots/29-codex-review.png)

**Learning** The review found slow-source failure paths and missed the solved-problem bug in [Entry 29](#entry-29).

## Entry 28

**Date** 2026-12-23

**Stage** Debug

**Surface, model, effort** Headless `codex exec`, GPT 6.2 Astra, high.

**Why this choice** Both high-severity findings involved timing across source requests, retries, or enrichment.

### Exact prompt

```text
Branch fix-deadlines from an up-to-date main. Our review found that one slow platform can hold up a
result the other platform has already returned. Fix both causes:

1. Codeforces: the limiter sleeps through Retry-After and queued work has no wait deadline. Give each
   request a maximum total wait of 20 seconds, including queueing and retries. If the next permitted
   start is past that deadline, fail at once with a rateLimited issue carrying retryAt. Keep the
   cooldown in force for later requests, never start expired queued work, and keep starts at least two
   seconds apart. Eligible stale data must still be used. A throttled catalog must report rateLimited,
   not upstream.
2. LeetCode: tag lookups run one after another with ten seconds each, so 20 slow lookups take about
   200 seconds. Use at most 20 distinct slugs and give all lookups together an 8-second deadline. At
   the deadline, abort the active lookup, start no more, and return counts and submissions with a tags
   timeout issue. Tags already fetched stay in use and cached.

Write failing tests first with fake timers: a CF 429 with Retry-After 600 while LeetCode succeeds, and
20 tag lookups that all hang while Codeforces succeeds. Both must return the healthy platform's data
within the deadline. Update docs/ARCHITECTURE.md with the two deadlines. Do not change unrelated code.
Run npm run lint, npx tsc --noEmit and npm run test:coverage. Commit, push and open a PR titled
"Fix: bound slow source requests" with a one-paragraph summary.
```

**What Codex did** Codex gave Codeforces requests 20 seconds to start and set a shared eight-second deadline for LeetCode tag lookups. Fake-timer tests covered both slow-source paths.

**What I accepted/changed** I accepted both deadline changes. The commit and PR were made outside the Codex run because its sandbox blocks git writes.

**Result** [PR #45](https://github.com/Vijay-C-S/preppulse/pull/45) and commit [8184250](https://github.com/Vijay-C-S/preppulse/commit/8184250). All 276 tests passed. The live check after deployment returned HTTP 200 in 6.7 s.

**Learning** A timeout on each fetch leaves queueing and sequential lookups able to delay analysis unless those waits also have deadlines.

## Entry 29

**Date** 2026-12-23

**Stage** Debug

**Surface, model, effort** Headless `codex exec`, GPT 6.2 Astra, high, two turns.

**Why this choice** The fix had to recognize shared problems across paired Codeforces rounds while preserving different problems with the same title.

### Exact prompt (first turn)

```text
You are on branch fix-shared-problems. Work here; leave the changes uncommitted, I will commit and open the PR.

Bug: PrepPulse can recommend a problem the student has already solved. Codeforces Div. 1 and Div. 2
rounds share problems under different contest IDs. A solve is stored under the contest where it was
submitted, but the catalog may list the same problem under the other contest, so the keys differ.
Live example: tourist solved "Cowboys" as 211C, but the catalog lists 212C and we treat it as unsolved.
On 23 Dec, 44 rated catalog problems were affected for that one handle.

Reproduce it first with a failing test that uses a small fixture. Find the root cause, then make the
smallest safe fix. Two different problems that happen to share a name must stay separate, so do not
match on name alone. Keep src/lib/core free of I/O and make no extra Codeforces requests. Test the
shared case in both directions and the same-name, unrelated-contest case. Update
docs/ARCHITECTURE.md if the solved-problem rule changes.

Do not change unrelated code. Run npm run lint, npx tsc --noEmit and npm run test:coverage. Finish by
explaining the root cause in three sentences and showing how the new test failed before the fix.
```

### Exact prompt (second turn)

```text
I checked this fix against live Codeforces data. It needs two corrections.

1. It hides different problems. Paired rounds can reuse a title: "Mr. Kitayuta's Gift" is 505A (rated 1100)
   and 506E (rated 3000), and "Drazil and His Happy Friends" is 515B (1300) and 516E (3100). Solving the
   easy one currently excludes the hard one. The catalog normally lists a truly shared problem once, so only
   carry a solve to a partner contest when the solved key itself is absent from the catalog.
2. The fixed list misses pairs such as 865/866, 541/542 and 1781/1782, and will miss every future round.
   Paired rounds almost always have consecutive contest IDs, so also treat contest ID plus or minus one as
   a partner, with the same exact title and the same absent-key condition. Keep the list for pairs that are
   not consecutive, such as 1413/1434, and remove list groups that the neighbour rule already covers.

Write the failing tests first: Kitayuta 505A solved with both 505A and 506E in the catalog keeps 506E, and a
consecutive pair that is not in the list excludes the shared copy. Keep the existing Cowboys and
unrelated-contest tests. Update docs/ARCHITECTURE.md to match. Leave the changes uncommitted. Run npm run
lint, npx tsc --noEmit and npm run test:coverage, and tell me how the new tests failed before the change.
```

**What Codex did** Codex reproduced the paired-round bug with a test. The run on the old code reported 2 failed and 11 passed. The second fix only carries a solve across rounds when the solved key is absent from the catalog and the exact title matches in a consecutive or explicitly paired round.

**What I accepted/changed** The first version passed 285 tests but was rejected after a check against live Codeforces data found that it hid different problems with the same title (505A and 506E) and missed pairs such as 865/866. I accepted the revised fix. The commits and PR were made outside the Codex run because its sandbox blocks git writes.

**Result** [PR #46](https://github.com/Vijay-C-S/preppulse/pull/46), failing-test commit [69bff99](https://github.com/Vijay-C-S/preppulse/commit/69bff99), and fix commit [6c49f7c](https://github.com/Vijay-C-S/preppulse/commit/6c49f7c). All 289 tests passed, and the revised fix excluded 82 already solved rated problems for tourist. Distant mirrors such as 1585/1591 and 886/889 remain a known limit.

**Learning** Passing tests were insufficient. Checking against real data exposed the wrong assumption about matching problems by title across paired rounds.

## Entry 30

**Date** 2026-12-23

**Stage** Debug

**Surface, model, effort** Headless `codex exec`, GPT 6.2 Sol, medium.

**Why this choice** Each of the four review changes was small and already specified.

### Exact prompt

```text
You are on branch fix-review-findings. Work here; leave the changes uncommitted, I will commit and open the PR.
Fix these four review findings, with tests:
1. LeetCode topic counts: if any row is malformed or GraphQL reports an error under matchedUser, report
   the topicCounts scope as incomplete and leave LeetCode counts out of scoring. Never show a guessed zero.
   Keep usable recent submissions, and still use an eligible stale snapshot for the counts.
2. Digest: a "short" plan must include result.explanation, within the message length limit.
3. Telegram: a 5xx response is "rejected" only when its JSON body has ok: false. Otherwise it is
   "unconfirmed", because the message may have been delivered. Never retry.
4. Dashboard: after success, announce a short summary in the existing aria-live region, for example
   "Analysis complete. 3 practice problems. LeetCode unavailable." Build the text in a pure, tested helper
   in view.ts and keep the cards outside the live region.
Do not change unrelated code. Run npm run lint, npx tsc --noEmit and npm run test:coverage. List what
changed for each finding.
```

**What Codex did** Codex kept incomplete LeetCode counts out of scoring, included the explanation in short digests, reported ambiguous Telegram 5xx responses as unconfirmed, and announced completed dashboard analysis through the existing live region. It added tests for the fixes.

**What I accepted/changed** I accepted all four fixes. The commits and PR were made outside the Codex run because its sandbox blocks git writes.

**Result** [PR #47](https://github.com/Vijay-C-S/preppulse/pull/47) and commits [c5e655a](https://github.com/Vijay-C-S/preppulse/commit/c5e655a), [3e7f2a2](https://github.com/Vijay-C-S/preppulse/commit/3e7f2a2), and [66ed931](https://github.com/Vijay-C-S/preppulse/commit/66ed931). All 304 tests passed.

**Learning** Tests can check that incomplete data stays out of scoring and uncertain delivery stays unconfirmed.

## Entry 31

**Date** 2026-12-24

**Stage** Debug

**Surface, model, effort** Headless `codex exec`, GPT 6.2 Astra, high.

**Why this choice** The change affects the core ranking rule, so a mistake would affect every plan.

### Exact prompt

```text
You are on branch fix-weak-topics. Work here; leave the changes uncommitted, I will commit and open the PR.

Bug: the daily plan can ignore the student's weakest topics. I ran the live site with my own handles
(Codeforces VijayCS, LeetCode Vijay_C_S) on 24 Dec. Graphs, trees, combinatorics and geometry have zero
solves and score 100/100, but all five picks went to overdue reviews: search, math, data-structures,
implementation and dp, which score 44 to 59. rankTopics in src/lib/core/plan.ts puts every due topic ahead of
every weak one, so anyone returning after a break gets five reviews and no weak topic.

Reproduce it first with a failing test that uses those topic scores and due dates in a small fixture. Then
change the ranking for normal (not cold-start) plans:
1. The first three places in the topic order go to due topics, oldest due date first, with the existing
   weakness tie-break.
2. All other topics follow by descending weakness, null last, whether or not they are due.
3. Break equal weakness scores by the order of TOPICS in src/lib/types.ts instead of alphabetically, so
   graphs and trees come before combinatorics and geometry.
Cold-start order, the two-per-topic cap, rating bands and the round-based selection stay as they are.

Test: more than three due topics, exactly three, fewer than three, equal scores, a weak topic with no
candidate in the rating band, and a due topic outside the first three that is also the weakest. Update existing
tests only where the rule really changed. Update rule 3 under "Selecting the daily practice plan" in
docs/ARCHITECTURE.md and add a short entry to docs/DECISIONS.md with the reason. Do not change unrelated code.
Run npm run lint, npx tsc --noEmit and npm run test:coverage. Finish by explaining the root cause in three
sentences and showing how the new test failed before the change.
```

**What Codex did** Codex reproduced the bug with a regression test that failed on the old code. It reserved up to three places in the topic order for overdue reviews, ordered the rest by weakness, and used `TOPICS` order to break equal weakness scores.

**What I accepted/changed** I accepted the ranking change. The commit and PR were made outside the Codex run.

**Result** [PR #48](https://github.com/Vijay-C-S/preppulse/pull/48), [c8d8a05](https://github.com/Vijay-C-S/preppulse/commit/c8d8a05). All 307 tests passed. In the 24 Dec live check with my own handles, all five picks had gone to overdue reviews scoring 44 to 59 while graphs, trees, combinatorics and geometry scored 100. The live plan after the fix had search, math, implementation, graphs and trees. The GitHub Codex review found no major issues.

![Daily plan and weakest topics after PR #49](screenshots/30-weak-topics.png)

**Learning** Earlier live checks with famous accounts did not expose the ranking bug. My own handles exposed it.

## Entry 32

**Date** 2026-12-24

**Stage** Build

**Surface, model, effort** (a) Headless `codex exec`, GPT 6.2 Sol, medium. (b) Headless `codex exec`, GPT 6.2 Sol, low.

**Why this choice** (a) The wording and card changes were specified and touched the planner, site, and digest, so they took medium effort. (b) A one-word grammar fix with a named test took low effort.

### Exact prompt (a)

```text
You are on branch improve-results. Work here; leave the changes uncommitted, I will commit and open the PR.

Make the results easier to act on. I tried the site with my own handles and found two problems: topic cards are
in a fixed order, so my weakest topics are at the bottom, and reasons such as "Search has been due since
2026-09-02" do not tell a student what that means.

1. Topic progress: show the weakest topic first. Sort by descending score, null last, ties in TOPICS order.
   Put the sort in a pure, tested helper in src/app/components/view.ts that does not mutate its input.
2. Plan reasons (src/lib/core/plan.ts, shared by the site and the Telegram digest):
   - Due topic with a lastSolveDay: say how long ago it was last solved in plain words, for example
     "You last solved a Search problem 3 months ago, so it is due for review. This one is rated 800
     (target 800)." Use days below 14, weeks below 60 days, then months, with correct singular forms,
     "today" and "yesterday". Work it out from planDay and lastSolveDay, not from the clock.
   - Due topic without a lastSolveDay: say it is due for another try.
   - Weak topic whose available counts are all zero: say no solved problems were found in that topic yet.
     A null count is unknown, so ignore it, and never claim zero when both are null.
   - Other weak topics: keep the weakness score, written as "72/100".
   - Cold-start picks must still say they are starter practice.
   Keep each reason short and grammatical for every topic label.
3. Topic cards: when the next review day is on or before planDay, show "Due now" instead of the past date.
   Future dates stay as they are.
4. Above the topic cards add one short line explaining the weakness score: higher means it needs more practice.

Keep the existing visual style, accessibility and layout. Add tests including the 13/14 and 59/60 day
boundaries, and update docs/ARCHITECTURE.md rule 5 to match. Do not change ranking or unrelated code.
Run npm run lint, npx tsc --noEmit, npm run test:coverage and npm run build.
```

### Exact prompt (b)

```text
You are on branch improve-results. Leave the changes uncommitted, I will commit them.
On live data a plan reason reads "You last solved a Implementation problem 3 months ago". Fix the article in
src/lib/core/plan.ts so every topic label reads correctly, and add a test that covers all 14 topics.
Change nothing else. Run npx tsc --noEmit and npx vitest run tests/core/plan.test.ts.
```

**What Codex did** Run (a) sorted topic cards by weakness, rewrote plan reasons, and added the “Due now” label and a line explaining the weakness score. A check on live data found “a Implementation problem”. Run (b) fixed the article and added a test covering all 14 topics.

**What I accepted/changed** I accepted the results changes and the follow-up fix. The commits and PR were made outside the Codex runs.

**Result** [PR #49](https://github.com/Vijay-C-S/preppulse/pull/49). Run (a) passed 322 tests ([88c634e](https://github.com/Vijay-C-S/preppulse/commit/88c634e)). Run (b) brought the suite to 336 passing tests ([fe3c929](https://github.com/Vijay-C-S/preppulse/commit/fe3c929)). Chrome checks at emulated viewport widths of 390 px and 320 px showed no horizontal overflow. The GitHub Codex review found no major issues.

![Results layout at phone width](screenshots/31-phone.png)

**Learning** The live check caught a grammar error after the initial 322 tests passed.

## Entry 33

**Date** 2026-12-24

**Stage** Automate

**Surface, model, effort** Headless `codex exec`, GPT 6.2 Sol, low.

**Why this choice** A one-line schedule change and a README note took low effort.

### Exact prompt

```text
You are on branch digest-time. Leave the changes uncommitted, I will commit and open the PR. Do not install packages.
The daily digest is scheduled for 02:30 UTC (08:00 IST), but GitHub started the scheduled runs at 09:25 UTC on
22 Dec and 08:59 UTC on 23 Dec, about 6.5 to 7 hours late.
1. In .github/workflows/daily-digest.yml move the cron to 00:07 UTC (05:37 IST). It avoids the start of the hour and
   leaves room for a delay. It must stay after 00:00 UTC because the plan day is the UTC date.
2. In README.md "Daily digest", give the new time and say plainly that GitHub can start scheduled runs hours late,
   with the two observed start times. Do not promise a delivery time.
3. Update any other doc that states the old time, except evidence/EVIDENCE_PACK.md, which records past work.
Change nothing else.
```

**What Codex did** Codex moved the digest schedule to 00:07 UTC (05:37 IST) and updated the docs to record the new time and the observed delays.

**What I accepted/changed** I accepted the schedule change. The commit and PR were made outside the Codex run.

**Result** [PR #50](https://github.com/Vijay-C-S/preppulse/pull/50), [b76a65d](https://github.com/Vijay-C-S/preppulse/commit/b76a65d). Telegram accepted a manual run on 24 Dec after the merge. No scheduled run at the new time has been observed yet. The GitHub Codex review found no major issues. [Actions run 51488724517](https://github.com/Vijay-C-S/preppulse/actions/runs/51488724517)

**Learning** The manual run confirmed Telegram acceptance after the merge.

## Entry 34

**Date** 2026-12-26

**Stage** Test

**Surface, model, effort** (a) Headless `codex exec`, GPT 6.2 Sol, medium. (b) Headless `codex exec`, GPT 6.2 Sol, low.

**Why this choice** Writing the simulation and its tests required medium effort. The specified documentation edits took low effort.

### Exact prompt (a)

````text
You are on branch simulated-profiles. Leave the changes uncommitted, I will commit and open the PR. Do not install packages.
No friends replied to the feedback request, so there is no user feedback. Add a reproducible simulation with invented
student profiles instead. It must never look like user feedback: no quotes, no names, no opinions, no satisfaction scores.
1. Add scripts/simulate-profiles.ts and the npm script "simulate". It calls the existing analyze() through its deps
   argument. Use the real fetchCodeforcesCatalog once and share the result. The Codeforces user and LeetCode profile are
   synthetic, built deterministically from fixed data and real catalog problems, with a fixed asOf of 2026-12-26T06:00:00Z.
   No randomness and no calls for any real user's profile.
2. Three profiles, matching the personas in docs/PROBLEM.md, with the planted gap declared as data next to each profile:
   - Second-year beginner: CF rating 900, about 30 accepted easy problems, mostly implementation and math plus some strings
     and sorting, recent activity. Planted gap: trees and graphs, never solved.
   - Final-year placement candidate: CF rating 1300, both platforms, broad practice. Planted gap: dp, few solves, many
     failed attempts, last solved about 60 days ago.
   - CP enthusiast: CF rating 1700, about 150 accepted, active this week. Planted gap: graphs, last solved about 90 days
     ago, though it was practised a fair amount before that.
   A catalog problem has several topics, so avoid ones that would accidentally practise a planted gap.
3. For each profile compute these checks from the AnalysisResult and report pass or fail honestly. Do not tune the
   profiles or the checks to make them pass:
   a. every planted gap is among the five highest weakness scores (score ties count as included);
   b. at least one planned problem has a planted gap as its primary topic;
   c. no planned problem was already solved;
   d. every planned problem is within 200 rating points of the profile's rating.
   Print a Markdown report: a line saying the profiles are invented and this is not user feedback, then per profile the
   inputs, the top five weakness scores, the planned problems with primary topic, rating and reason, and the four checks.
   A failed check is a finding, so still exit 0; exit 1 only when the catalog is unavailable.
4. Keep the profile builder and checks exported and covered by a short Vitest file in tests/scripts/, with a small fake catalog
   and no network. Do not change src/.
Your sandbox has no network, so I will run npm run simulate myself. Run lint, tsc and the new tests.
````

### Exact prompt (b)

````text
You are on branch simulated-profiles. Leave the changes uncommitted, I will commit. Documentation only, do not install packages.
The simulation in scripts/simulate-profiles.ts was run with the live catalog on 26 Dec 2026. Its full output is in
_private/sim-output.md (do not link to or mention that path). Use only facts from there, the code and this prompt.
1. docs/PROBLEM.md: add a section "Simulated walkthrough (not user feedback)" after the success metrics. State first that the
   site link and three questions were sent to friends, that nobody had replied by 26 Dec, that the seven-day pilot was not run,
   and so there is no user feedback and the pilot targets are unmeasured. Then say the three student profiles are invented.
   Give one compact table (profile, planted gap, planned problem for the gap, checks passed out of 4) and the npm command.
   Explain the one failed check: for the CP enthusiast, graphs was planned first because its review was due, but it was not
   among the five highest weakness scores, because the recency term stops growing after 14 days and 24 past solves keep the
   deficit low. Say too that the beginner's top-five pass is weak evidence, since eight topics tie at 100. Say what a
   simulation cannot show: whether students like, trust or follow the plan. Record the score limit as a known limit, not fixed.
   Correct the earlier sentence that calls the pilot the primary validation so it does not read as if the pilot happened.
   Keep the pilot questions and targets as a plan for later.
2. README.md: a short "Validation" section before "How Codex was used" with the same honest summary in 2 to 3 sentences, a link
   to that section and the npm run simulate command. Add entry 34 and PR #53 to the Test row.
3. evidence/EVIDENCE_PACK.md: add Entry 34 (Stage Test, 2026-12-26) in the format of Entry 33, headless codex exec, GPT 6.2 Sol.
   Run (a) medium wrote the script and tests; run (b) low is this documentation run. Paste both prompts verbatim, (a) from
   _private/P-simulate.txt and (b) this prompt from _private/P-simulate-docs.txt. Result: PR #53, commit c946880, 339 tests,
   11 of 12 checks passed. The commit, PR and live run were made outside the Codex runs. Add matching rows to the summary
   table and update the model and effort totals.
Write plainly. Do not invent opinions, quotes or users. Preserve all past entries.
````

**What Codex did** Run (a) wrote the simulation script and tests. Run (b) documented the results and the status of the planned pilot.

**What I accepted/changed** The README validation text was reworded to give the simulation result first, and a wrong separator character was corrected. The commit, PR and live catalog run were made outside the Codex runs.

**Result** [PR #53](https://github.com/Vijay-C-S/preppulse/pull/53), [c946880](https://github.com/Vijay-C-S/preppulse/commit/c946880). All 339 tests passed. The live catalog run passed 11 of 12 simulation checks.

**Learning** A due review can put a topic first in the plan even when it ranks outside the top five by weakness score. The simulation cannot measure whether students follow the plan.

## Entry 35

**Date** 2026-12-26

**Stage** Document

**Surface, model, effort** Headless `codex exec`, GPT 6.2 Sol, medium.

**Why this choice** The edits were specified, and the stage links, setup commands, and run totals needed verification.

### Exact prompt

````text
You are on branch document-stage. Leave the changes uncommitted, I will commit and open the PR. Documentation only. Do not install packages.
The challenge names eight stages: Understand, Plan, Build, Test, Review, Document, Ship, Automate. Our README table uses
Debug and Deploy and has no Document row, so a reader cannot match our work to the stages. Read README.md,
evidence/EVIDENCE_PACK.md and docs/ first, and use only what is recorded there.
1. README.md "How Codex was used": use exactly those eight stages in that order. Move the Deploy row's work to Ship. Merge the
   Debug row into Review as the fixes that followed review and real-data checks, keeping every link. Add a Document row that
   links documentation work Codex really did, such as entry 02, the documentation run in entry 34 (b), and entry 35.
   Do not list a document as Codex work unless an entry records it.
2. README.md: list the project documents briefly where a new reader would look (AGENTS.md and the files in docs/). Check the
   setup steps against package.json and .env.example, and add the clone step and the optional .env setup for the local digest
   if they are missing. State only what the code does.
3. evidence/EVIDENCE_PACK.md: near the top, add a short "Stage names" note saying that entries keep the label used at the time,
   Deploy corresponds to Ship, and Debug entries are listed under Review in the README. Then add a "Codex capabilities used"
   table with capability, how it was used here, and entry links. Include only capabilities the entries record, for example the
   CLI, headless codex exec, the VS Code extension, Codex cloud, web search, GitHub @codex review, read-only sandbox review and
   AGENTS.md.
4. evidence/EVIDENCE_PACK.md: add Entry 35 (Stage Document, 2026-12-26) in the format of Entry 34, headless codex exec, GPT 6.2 Sol,
   medium, PR #55, with this prompt verbatim from _private/P-document.txt. The commit and PR were made outside the Codex run.
   Add its summary row and update the model and effort totals.
Do not change the text of past entries. Write UTF-8 and keep the existing separator characters. Check that every relative link
and anchor you add resolves. Write plainly, without praise.
````

**What Codex did** Updated the README stage table, added a guide to the project documents, and documented cloning and running the digest locally. Added the stage names note, capabilities table, and this entry to the evidence pack.

**What I accepted/changed** Codex left the edits uncommitted for my review. The commit and PR are handled outside the Codex run.

**Result** [PR #55](https://github.com/Vijay-C-S/preppulse/pull/55). The README links the eight challenge stages to the recorded work.

**Learning** A shared stage table lets readers find the evidence while keeping the original stage labels in each entry.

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
