# Codex Evidence Pack

| Stage | Surface requested | Model requested | Reasoning effort requested | Why | Commit/PR |
| --- | --- | --- | --- | --- | --- |
| Understand / Plan | Codex CLI | STRONG | Medium | The agent rules need judgment. The repository structure is already specified. | Root commit on main, chore: project foundation (AGENTS.md, README, evidence pack) |

## Entry 01

**Date** 2026-11-30  
**Surface, model, effort** Codex workspace session. The requested configuration appears above. The CLI launch and exact runtime settings were not independently verified.  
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
**What I accepted/changed** Awaiting author review.  
**Result** Documentation foundation created. Application checks require the package manifest and TypeScript scaffold. Session screenshot pending a verified capture.  
**Learning** Injecting time lets a scheduler test the exact day a topic becomes due.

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
