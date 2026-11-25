<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project
Next.js 16 App Router, React 19, strict TypeScript, Tailwind 4. Package manager: npm.
Commands: `npm run typecheck` | `npm run lint` | `npm test` (node --test) | `npm run build`.
No formatter (no prettier). Dev server: `npm run dev`.

## Architecture
Read docs/ARCHITECTURE.md. Pure logic lives in src/lib (each file has a *.test.ts beside it),
UI in src/components, routes in src/app. Respect those layer boundaries.
Design tokens: docs/design-tokens.md. Copy rules: docs/content-rules.md.
No new dependency without asking.

## Code rules
- Small, focused diffs. Every behavior change gets a test.
- Never edit a test just to make it pass. No swallowed errors.
- No `any` without a comment saying why.
- Never read, print or commit secrets or .env files.

## Process
- Non-trivial work (more than 2 files, or any behavior change): write a plan in
  docs/plans/<name>.md and wait for my approval before coding.
- Before saying "done": run typecheck, lint and tests, and report exactly what you ran.
- If unsure, say so and read the code instead of guessing APIs.

## Learning mode
- Give a 1-2 line "why this approach" for non-obvious choices. Show plan and trade-offs before code.
- If I write "hint only" or "I'll write this", give guidance, not the solution.
