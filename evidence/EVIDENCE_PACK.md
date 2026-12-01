# Codex Evidence Pack

| Stage | Surface requested | Model requested | Reasoning effort requested | Why | Commit/PR |
| --- | --- | --- | --- | --- | --- |
| Understand / Plan | Codex CLI | GPT 6.2 Astra | Medium | The agent rules need judgment. The repository structure is already specified. | [`42a16b1`](https://github.com/Vijay-C-S/preppulse/commit/42a16b19ea09452c40dca590d503defa1d80cfcc) |
| Housekeeping | Codex CLI | Gpt 6.2 Sol | Low | Small mechanical doc edits don't need deep reasoning; low effort is faster and cheaper. | [Entry 02](#entry-02) |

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
**Surface, model, effort** Codex CLI, Gpt 6.2 Sol, low.  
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

3. Add a new Entry 02 for this fix: surface Codex CLI, model Gpt 6.2 Sol, effort low,
   why: "Small mechanical doc edits don't need deep reasoning; low effort is
   faster and cheaper." Include this exact prompt.

Commit as "docs: complete evidence entry 01, tidy .gitignore" and show me the diff.
```

**What Codex did** Updated Entry 01 and its summary row, embedded the foundation screenshot, and removed the `_private/` ignore rule.
**Result** Recorded in `docs: complete evidence entry 01, tidy .gitignore`.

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
