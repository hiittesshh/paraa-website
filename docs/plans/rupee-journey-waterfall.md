# Plan: the rupee over time, one journey, and the fee waterfall

Status: **approved and built 2026-11-19.** Rupee after Basket; delete the withdraw and custody prototype files; ₹1,00,000 everywhere.

**Built, with one change from the plan:** the rupee chart sits on white, not on an ink panel. Basket above is a full ink
section and the loop below is on ink, so a third dark block in a row was too heavy. It's an ink line with a gold
highlighter on the years the rupee got stronger. Also removed with the withdraw UI: `lib/withdraw.ts` (+ test), absorbed
into `lib/journey.ts`; `CUSTODY_AMOUNT` and `balanceAfter` in `lib/custody.ts`. Disclosure `withdraw-worked-v1` became
`journey-worked-v1`; `journey-example-v1` and `rupee-chart-v1` are new.

Three changes to the homepage. All three use the site's existing visual language: contained ink blocks, gold as the
only accent, one object per section, and the "shrinking bar" vocabulary the owner accepted in round 18h (light
track = what you started with, ink = what you have now, hatching = what a step took away, gold = what it added).
No new dependencies.

## Why these three, and why this way

- The page tells the same 5-step journey three times in a row (money loop, "Follow your ₹10,000", "Getting your
  money out"). Merging them into the loop, which the owner already approved, removes about two screens and the repeats.
- A fee waterfall is hard to read when the fees are 2–3% of the amount: the slices come out a few pixels wide.
  That's why round 18h replaced the bad-year waterfall. The design below fixes that with a zoom, not a cut-off axis.
- The rupee chart was liked in round 7 and taken off in round 11 (decision 13: "off the page until RBI/FBIL data
  exists"). It comes back behind the same kind of data gate as fees: built now, live only when a real series is supplied.

---

## 1. "What a dollar cost in rupees" (`#rupee`)

**Place:** a new section after Basket. What you're buying is priced in dollars, so the currency comes next.

**The visual: a gold line on a contained ink panel, with a year scrubber.**
- One gold line: ₹ per US$, annual average, 1980–2026. Grid lines are hairlines, with labels only at the start, the end and every decade.
- **The years the rupee got stronger** are marked under the axis as small upturned notches in light, not
  red, so they read as events rather than errors. Hovering or scrubbing to one lights that stretch of the line.
- **A scrubber** (a native `<input type="range">` styled as a thin gold hairline with a handle) moves across the
  years. A large readout follows it: **"In 2007, $1 cost ₹41.35"**, and beside it at the same size **"Today, $1
  costs ₹88.00"**. No "₹1,000 then is worth X now" maths: the birth-year calculator was removed in round 4 and this
  must not turn back into it.
- **Both directions, equal weight (R2, R8):** a row of four cells at the same size: Years the rupee weakened ·
  Years it got stronger · Largest one-year weakening (year, %) · Largest one-year strengthening (year, %). All derived from the series in code, never typed in.
- The line draws once when the section enters the screen. Under reduced motion it's shown already drawn.
- **Source line** under the chart: "Annual average, ₹ per US$ · Source: … · as of …" (R3).
- **"See the numbers"**: a `<details>` with the full table, so the chart can be checked and read by a screen reader.
- Mobile: the chart is full width and about 240px tall, the scrubber sits under it, and the four cells form a 2×2 grid.

**Copy (R9, ≤ 20 words per headline):**
- Heading: "What a dollar cost in rupees, 1980 to 2026"
- Lede: "Your basket is valued in dollars, so the rupee's moves change what it's worth to you, in both directions."
- New disclosure `rupee-chart-v1` (R15): "The rupee weakened in most of these years, but not all, and the past
  doesn't tell you what it will do next." Then the existing `rupee-both-v1` sentence.

**Data gate:** `lib/rupee.ts` gets `RUPEE_SOURCE: { name, url, asOf } | null` (null today). Null → the section isn't
rendered. With `?prototypes` it renders on the illustrative series with an Example tag.

**Files:** `lib/rupee.ts` (+ `rupeeStats(from, to)` and tests in `rupee.test.ts`), `components/home/rupee.tsx`
(server shell), `components/home/rupee-chart.tsx` (client), `content/disclosures.tsx`, `app/page.tsx`, `lib/nav.ts`
(only once it's live).

---

## 2. One journey: the money loop becomes the whole story (`#how`)

**What changes:** the loop stays as it is (the coin, the route, the "Matures" turn). Each step becomes something you
can open. "Follow your ₹10,000" and the "Getting your money out" section are folded into it and removed.

**The interaction:**
- Every step icon is a button. Tapping one **sends the coin travelling there** along the route and parks it, and the
  **step panel** inside the ink block changes to that step. "Play the journey" resumes the loop.
- The coin's auto-play never changes the panel by itself (text that moves on its own fails WCAG 2.2.2). Only the visitor does.
- **"Matures" becomes a stop you can open too:** the maturity period, the early-exit route and its cost.
- **A running balance in the empty middle of the loop** (desktop): "Your ₹1,00,000 → ₹99,500 now", stepping down
  as you move through the steps, from the same receipt as the fee calculator.

**The step panel** (under the route, inside the ink block): the step name on the left, and four cells on the right:

| Cell | Example (step 3, Invest) |
|---|---|
| Who holds it | Entity, country, one-line role, "Registered with [regulator], No. …, Look it up ↗" |
| What you own now | "Units of the basket" |
| How long | the owner's timing, or "We haven't published this yet." |
| What it costs on ₹1,00,000 | ₹1,493, management fee for 12 months |

Step 5 (Withdraw) also lists "What can slow it down" (name mismatch, incomplete KYC, bank holiday, maturity date).

**One amount everywhere:** ₹1,00,000 for 12 months, ended flat, the same as the fee calculator and the bad-year
calculator. The ledger's ₹10,000 goes.

**Mobile:** the loop is already one column. The panel opens inline under the tapped step.

**No JS / reduced motion:** every step's panel is rendered under its step as a plain list. The coin doesn't run, the route is fully drawn, and nothing is hidden.

**Data:** the panel shows only what exists. Holders appear only when `CUSTODY_HOPS` is complete (R6, as now). Costs appear only when the fees are supplied. Otherwise each cell reads "We haven't published this yet." `?prototypes` fills them with the example data, tagged.

**Files:**
- new `lib/journey.ts` + `journey.test.ts`: merges the steps, holders, timings and cost keys into one list, plus `journeyBalances(receipt)`.
- `components/ui/money-loop.tsx` (+ `.css`): selectable steps, the coin travels to a chosen step, the balance.
- `components/home/journey-panel.tsx` (new, client).
- `how-it-works.tsx`.
- `hash-handler.tsx`: `#withdraw` and `#custody` forward to `#how` and open the matching step.

**Removed:** `withdraw.tsx`, `withdraw-section.tsx`, `withdraw-stepper.tsx`, `withdraw-example.tsx`, `custody.tsx`,
`custody-ledger.tsx`, `custody-example.tsx`. Their data moves into `lib/journey.ts`. `lib/withdraw.ts` and
`lib/custody.ts` stay if `journey.ts` reuses them, and their tests stay. These files are all uncommitted
prototypes from today.

---

## 3. The fee waterfall: "Where your ₹1,00,000 goes" (`#fees`)

Replaces the line list in the ink receipt card. The sliders, the total and the two equal "ends flat / falls 10%" cells stay.

**The visual: a bar with a zoom lens.**
1. **The whole amount.** One full-width bar = ₹1,00,000: ink for what reaches your bank, and a hatched end for the
   charges. In the "falls 10%" view a second segment, in a different hatch, shows **what the market took**, separate
   from **what we charged**. Keeping those two apart is the honest part.
2. **The lens.** Two fine lines run down from the hatched sliver and open it into a second full-width bar = **the
   ₹2,483 in charges**, split into labelled pieces in the order money moves: money in ₹500 · management ₹1,493 ·
   money out ₹490. A charge that comes to ₹0 is listed under the bar ("Performance fee ₹0: no gain to charge on")
   rather than drawn as an invisible slice.
3. Each bar is 100% of a figure written beside it, so no axis is cut and nothing is exaggerated.

**Motion:** widths ease over 500ms as the sliders move. The lens lines draw once when the card enters the screen. Under reduced motion everything is shown in its final state.

**Accessibility:** the pieces are an `<ol>` with visible labels and rupee amounts, and the bars are decorative.
The existing live region still speaks the total and both outcomes.

**Files:** `lib/fees.ts` + `fees.test.ts` (`feeSegments(receipt)`: the pieces and their shares, summing exactly to 1
at full precision), `components/home/fee-waterfall.tsx` (new), `fees-calc.tsx` (the receipt list replaced).

Out of scope: the comparison table under it. It's the next fix (one question at a time), as a separate plan.

---

## Page order after

Hero · Basket · **Rupee** · How it works (**one journey**) · Security · Run the numbers · Run the fees (**waterfall**) · FAQ · Ask

## Build order

1. The `lib` work and its tests: `rupeeStats`, `journey.ts`, `feeSegments`.
2. Fee waterfall: it's the smallest, and the journey's costs reuse the same receipt.
3. One journey, then remove the old sections.
4. Rupee chart.

## How I'll check it

- `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
- Screenshots at 390, 768 and 1440, with motion on and with reduced motion. I'll look at every one before calling it done.
- Keyboard: the steps, the scrubber and the toggles work by keyboard, and focus is visible.
- No sideways overflow at 320px, and no console errors.
- The `reviewer` subagent on the diff before you commit.

## Decisions I need from you

1. **Rupee section placement:** after Basket (my pick), or after How it works?
2. **Delete the withdraw and custody prototype files** once their content lives in the journey? (They're uncommitted, so
   deleting them can't be undone from git.)
3. **₹1,00,000 everywhere**, replacing the ledger's ₹10,000?

## Still needed from the owner before any of this goes public

A real RBI/FBIL rate series with its source and date · the fee schedule · maturity and early-exit terms · custody holders · withdrawal timings.
