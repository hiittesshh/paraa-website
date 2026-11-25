# Plan: the comparison as a scene — "Where would your ₹1,00,000 sit?"

Status: **approved 2026-11-19** ("Its good, we can work around it"). Implemented by a Sonnet subagent, verified here.
Five text layouts were rejected first (table · five-option rows · head-to-head · paths · one-question-at-a-time ·
scales); the owner chose a scene in the 3D calculator's language instead. Owner constraint: **never write "bank" or
"FD"** — the fixed-interest option is described only by behaviour.

## Mockup

The approved mock: [img/compare-mock.html](img/compare-mock.html) (open in a browser; tap the containers).

![Scene, nothing picked](img/compare-desktop.png)

![Scene, Paraa's basket picked](img/compare-selected.png)

## The design

Section `#compare`, after Run the numbers. Title: "Where would your ₹1,00,000 sit?" Lede: "Three places it could go.
Tap one and watch what it charges, what can shake it, and when it opens. No winner — each has a catch."

One ink board, one stage. Three containers in a fixed order (not a ranking):
1. **A fixed-interest option** — a steel safe. "Interest set on day one, for a term."
2. **An index fund** — a glass box with a market line. "Follows Indian shares."
3. **Paraa's basket** — a gold-rimmed basket holding the three mini blocks. "US stocks, gold and crude oil."

Your ₹1,00,000 is a pile of gold coins on the stage. Tapping a container:
- slides the coins under it;
- chips the charge off as falling coins with the figure (₹0 · −₹500 · −₹2,483 "every charge counted, first 12 months");
- floats up tags for what can move it (safe: "Nothing, day to day"; fund: "Indian share prices"; basket: US stocks ·
  Gold · Crude oil · ₹↔$) and trembles the container by that amount (safe: none; basket: most);
- shows a lock pill for when it opens (end of the term · any working day, 2–3 days · after it matures, 12 months);
- fills the caption strip: name, cost, tax line, and **The catch** in gold at equal weight for every option. Paraa's:
  "The highest charges of the three, locked until maturity, and a stronger rupee lowers your rupee value."

## Rules kept

No winner, no sorting, no brand names, nothing picked by default (R5). The catch at equal weight (R8). One footer
line with the Example tag, as-of date and source (R3), "Fixed order, not a ranking", "Your CA confirms tax". Paraa's
cost figure comes from `lib/fees.ts` (never typed in), so it always equals the journey's receipt.

## Build notes

- **Data** (`lib/compare-scene.ts`, new + tests — `lib/compare.ts` stays untouched so the dormant fees components
  still compile): three options (`fx`, `ix`, `pa`), each `{ name, sub, moves[],
  currency?, cost (fraction | from fees), open, tax, catch, source, asOf }`, all nullable. Production: competitor
  figures are null until sourced → the whole section renders nothing. `?prototypes` → example data, tagged.
- **UI**: `components/home/compare.tsx` (server gate, same pattern as the old fees gate), `compare-scene.tsx`
  (client) + `compare-scene.css`. The scene is `aria-hidden` decorative; the containers are real buttons
  (`aria-pressed`), the caption strip is real text, a live region announces the pick, and the full three-option
  summary is server-rendered for no-JS and screen readers. Reduced motion: no shake, no falling coins, final state.
- **Disclosures**: `compare-example-v1` (example line) and `compare-foot-v2` (fixed order / not ranked), replacing
  `compare-foot-v1`.
- **Page**: `<Compare />` after `<Tools />`; `hash-handler.tsx` forwards the dead `#fees` to `#compare`.
- The old "Run the fees" components stay in the tree untouched (owner hasn't approved deleting them); they render
  nothing and nothing imports them from the page.

## Checks

Typecheck, lint, tests; screenshots at 390 and 1440, motion on and reduced; keyboard; no sideways overflow; no
console errors; `reviewer` subagent before commit.
