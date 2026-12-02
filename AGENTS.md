# AGENTS.md — PrepPulse

PrepPulse coaches students using public Codeforces and LeetCode progress. It identifies weak or neglected topics, schedules practice with spaced repetition, and sends a daily Telegram digest.

## Stack

Next.js App Router, strict TypeScript, Tailwind CSS, Vitest, Vercel, and GitHub Actions for CI and the daily schedule. Version 1 stores handles in browser localStorage and reads digest configuration from environment variables or Actions secrets. It requires no database.

## Repository layout

- `src/app/` holds pages and routes.
- `src/lib/sources/` fetches Codeforces official API and LeetCode public GraphQL data, one file per platform.
- `src/lib/core/` contains pure topic normalization, weakness scoring, and scheduling functions.
- `src/lib/notify/` formats and sends Telegram messages.
- `scripts/` contains CLI entry points such as the daily digest.
- `tests/` mirrors the library structure.
- `docs/` records the problem, architecture, and decisions.
- `evidence/` holds the Codex Evidence Pack. Preserve past entries.

## Commands

After the app scaffold lands, use `npm install` to install dependencies, `npm run dev` for development, and `npm run build` for a production build. Run `npm run lint`, `npx tsc --noEmit`, and `npm test` before finishing. All three must pass.

## Rules

1. Keep core logic free of network calls and I/O. Pass time as an argument wherever results depend on the clock.
2. Cover every new core function and its edge cases with Vitest.
3. Keep network calls in sources and notify. Use timeouts, typed responses, and graceful handling of private profiles, unknown handles, and rate limits.
4. Cache responses and limit Codeforces traffic to one request every two seconds (the official API limit).
5. Read TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, CF_HANDLE, and LC_HANDLE from process.env. Never commit secrets. Keep the local .env.example current using placeholders.
6. Keep changes focused. Use clear names and comment only where the reasoning is non-obvious.

## Done means

Deliver the requested change, its tests, passing checks, and a one-paragraph summary of what changed and why.
