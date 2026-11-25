# Architecture

One page. Verified against the code on 2026-11-19. Lines marked **UNVERIFIED** are inferred, not seen.
Where it conflicts with the code, fix this file. For design decisions see `build-brief.md`.

## Stack
Next.js 16 App Router (`cacheComponents`, `partialPrefetching`), React 19, strict TypeScript,
Tailwind 4 through PostCSS, Poppins and Cinzel via `next/font`. Hosted on Vercel (named in `next.config.ts` comments).
Package manager is npm.

## Layers (`src/`)
| Folder | What belongs here |
|---|---|
| `app/` | Routes (`page.tsx`, `layout.tsx`), `api/advisor-request/route.ts`, the `actions.ts` Server Action, metadata files (`sitemap`, `robots`, OG images), and `globals.css`, which holds every design token. |
| `components/home/` | Homepage sections, one section per file (some have a paired `.css`). |
| `components/site/` | Chrome shared across pages: header, footer, mobile menu, brand, page shell. |
| `components/ui/` | Small reusable primitives (Button, Field, Tabs, Panel, Section ...). |
| `components/motion/` | Scroll, reveal and entrance behaviour. Mounted from the page; most render nothing visible. |
| `content/` | Long-form copy as components (`disclosures.tsx`). |
| `lib/` | Pure logic and formatting (tax, fees, basket, custody, rupee ...) plus request validation and forwarding. |

## Boundaries observed
- `lib/` does not import from `components/` (no such import found). `components/` imports `lib/` through `@/lib/...`.
- Every `lib/*.ts` that has logic has a `*.test.ts` beside it, run by `node --test` (`npm test`).
- Forwarding of the "Ask a CA" form lives in `lib/advisor-forward.ts`. Both the route and the Server Action call it.
- The `@/*` alias maps to `src/*`.

## Conventions observed
- Routing: file-based App Router. Routes: `/`, `/about`, `/privacy`, `/terms`, `/risk-disclosure`.
- The homepage is a server component that composes sections in order. Components that need browser state carry `"use client"` (33 files in `src/`).
- Styling: Tailwind utilities plus design tokens in `globals.css`. `design-tokens.md` says no raw hex in components.
- Env: only server vars `ADVISOR_REQUEST_WEBHOOK_URL` / `_TOKEN`, plus one public var, `NEXT_PUBLIC_SITE_URL`, read in `lib/site-url.ts`. `.env.example` does not list `NEXT_PUBLIC_SITE_URL`.
- Production builds fail if an unfinished-fact marker is left in `src/` (`scripts/todo-guard.mjs`, called from `next.config.ts`).
- Security headers are set in `next.config.ts` (frame-ancestors only CSP, nosniff, referrer policy).

## Also observed
- `about`, `privacy`, `terms` and `risk-disclosure` compose from `components/site/page-shell` and `components/ui/`.
- `components/ui/prototype-mode.ts` is a review-only switch: it is true when the URL has `?prototypes`, and the server render never depends on it. Five homepage files use it.
- `basket-original.tsx` and `basket.tsx` are alternates, and `page.tsx` says one is switched off. Unused alternates are kept in the tree on purpose.
- Stale references: `scripts/todo-guard.mjs` exempts `components/paraa/todo.tsx`, and the README layout lists `paraa/` and `watermelon/`. Neither folder exists.

## UNVERIFIED - confirm
1. Each `home/*.tsx` is meant to be one homepage section. Helper files such as `*-example.tsx` and `*-stepper.tsx` exist beside them, and I did not check the pattern.
2. There is no data-fetching layer. The site only forwards one form submission, so no fetch or cache conventions are written down.
