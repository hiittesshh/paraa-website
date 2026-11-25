# Trust features: design (2026-11-19)

Four additions to the one-page site. Status: **design only, nothing built.** Each follows the existing pattern: a server shell in `src/components/home/`, pure maths in `src/lib/` with tests, a gap in what the owner has supplied (`facts.ts`, `links.ts`) rendering nothing or plain words instead of an invented number, and the copy rules in `content-rules.md` §0.3.

## The constraint that shapes all four

`src/lib/facts.ts` has fees, minimum amount, maturity, early exit and custody all `null`. The owner has not supplied them. So every feature below is **data-driven with a null state**. We build the full UI now, behind the data, and it goes live when the owner fills the numbers in. Until then:

- the fee calculator and comparison show nothing (the section does not render);
- the custody ledger shows no hop that is missing a named entity (R6);
- the withdrawal timings read "We haven't published this yet" (the same wording the FAQ already uses).

For review, each section can render with a clearly tagged *Example* dataset when `?prototypes` is in the URL, the way the bad-year prototypes already work. The example data never ships.

Proposed page order: Hero · Basket · How it works (+ custody ledger) · **Getting your money out** · Security (+ **Check us**) · Run the numbers · **Run the fees** · FAQ · Ask. Sections alternate white and `alt` as now.

---

## 1. Run the fees (fee calculator + indirect comparison)

**Anchor:** `#fees`. **New files:** `src/lib/fees.ts` (+ `fees.test.ts`), `src/lib/compare.ts`, `src/components/home/fees.tsx` (server shell), `fees-calc.tsx` (client).

### Calculator (left) and receipt (right)
Same card pattern as the bad-year calculator (inputs left, answer panel right, sticky on desktop).

- **Inputs:** amount slider ₹10,000–₹10 lakh (default ₹1,00,000, same as the other calculator); months 6–60 (default 12); assumed return slider −10% to +10% **defaulting to 0%** (R5).
- **Receipt:** one line per charge, in rupees on the chosen amount (R7), then a total: "On ₹1,00,000 for 12 months you'd pay ₹X in fees." Lines are exactly the fees the owner publishes: money in, management, performance, money out, early-exit charge if the months are under the maturity. Taxes are a separate line "Not included: tax. Your CA will confirm yours."
- **Both directions (R2/R8):** under the total, a two-cell row at the same size: "If the basket ends flat: you'd have ₹A" and "If it falls 10%: you'd have ₹B". The currency sentence from `rupee-both-v1` sits beside it.
- **Maths (`fees.ts`):** pure functions, full precision, round half-up only on display (R10). `FEES` object with every field `number | null`; `feeReceipt(amount, months, assumedReturn, FEES)` returns `null` unless every field is supplied. Tests check hand-worked cases.

### Comparison: shown by the visitor, not by us
No "us vs them" table, no winner, no ranking, no brand names.

- Heading: **"Ask the same five questions of anything you're considering."** The questions: What does it cost in rupees a year? What can move its value? How long is the money tied up? How do you get it out? How is the gain taxed?
- Below it, **option chips** the visitor turns on or off: *Bank fixed deposit · Mutual fund (index) · Gold · Debt fund · Paraa's international basket*. Default: all on, in a fixed order that is **not** sorted by cost or return (R5). Paraa is one column, styled the same as the rest.
- Each option answers the five questions on the visitor's chosen amount, from `compare.ts`. Every cell carries an as-of date and a source (R3). Where a category is better than us on a question, the cell says so plainly, because the point is that the visitor concludes it themselves.
- Mobile: one card per option; desktop: a table with a caption and `<th scope>` headings.
- Cells with no sourced figure stay "Not shown" rather than a guess. Categories, not company names: named competitors need Compliance sign-off first (comparative-advertising rules).
- The deliberate side effect: the comparison shows our weaknesses (currency risk, a longer tie-up, tax on foreign assets). That's what makes the page believable.

**Needs from the owner:** the fee schedule; the lock-in (maturity); sourced, dated benchmark figures for the other categories (who keeps them current?).

---

## 2. Live proof of custody ("Follow your ₹10,000")

**Anchor:** `#custody`, inside How it works, below the loop. **Files:** `src/lib/custody.ts`, `src/components/home/custody.tsx`. `FACTS.custody` and the FAQ link here.

A vertical **ledger** that follows one amount through the same five steps as the loop. A sticky balance card on the left tracks the amount; each hop on the right is a row, and the active row takes over as you scroll.

Each hop shows:
1. **Where the money is** (your bank → payment partner → Paraa wallet → the fund's account → back).
2. **Who holds it**: legal entity name, country, role in one line ("holds the fund's assets"), the regulator and the number, with a link to that regulator's own lookup.
3. **What you own at this moment**: "₹10,000 in your bank" → "₹10,000 in your Paraa wallet" → "units of the basket" (consistent with the existing "you hold units, not the shares" line).
4. **What it costs at this hop**, in rupees (from `fees.ts`), so the balance card visibly shrinks by the real charges.

**Rules:** a hop renders only when entity, role, regulator and number are all real and the link opens the regulator's own page (`content-rules.md` §0.2). No safety words (R1): no "safe", "protected", "insured". "If this firm fails" needs a lawyer-written line before it appears. With JS off or reduced motion the ledger is a plain ordered list. If `CUSTODY_HOPS` is null the whole block is absent; nothing is placeholder-filled.

**Needs from the owner:** every holder's legal name, country, regulator, registration number and lookup URL; legal wording on what happens if a holder fails.

---

## 3. Check us

**Anchor:** `#check-us`. Replaces the outlined "Registered with FIU-IND" tile in Security (`security.tsx`, keeps `#security-registration` as an alias) with a wider block.

Contents, each line shown only when its value exists:
- Legal entity name and CIN, with a link to the MCA company lookup;
- FIU-IND registration number (`FIU_REG_NO`);
- Grievance officer and the escalation route;
- Official channels: domain and app listing (`APP_URL`), plus "We never ask for your OTP or PIN";
- A button **"Check the FIU-IND list"**. It opens the FIU's own page in a new tab (`rel="noopener noreferrer"`), labelled "Opens fiuindia.gov.in" so nobody thinks they are still on our site.

**The `fiu-band-v1` sentence stays directly beside the button** (Round 10 rule): registration is for anti-money-laundering reporting and is not approval of the investment. The button label never says "verified", "approved" or "certified", and no FIU logo or emblem appears.

URL lives in `links.ts` as `FIU_CHECK_URL: string | null`; null hides the button and the rest of the block still works.

### ⚠ Needs a decision before building
I looked for the page you described and **could not find an official FIU-IND page that lists registered companies.** What I found:
- FIU-IND's own site (fiuindia.gov.in) publishes compliance orders and lists of non-compliant NBFCs, not a lookup of registered firms. I did not find a registry page.
- The list the public usually points to (28 providers, Dec 2023) came from a **Parliament reply**, and it is a list of **crypto (virtual digital asset) service providers.** One secondary source says FIU-IND does not publish the list on purpose, so registration isn't read as a licence. I couldn't confirm that from FIU-IND directly.

Two consequences: (a) I won't guess a URL; send me the exact page you have in mind and I'll put it in `FIU_CHECK_URL`. (b) If it is a crypto-provider list, it clashes with rule R14 (no crypto in marketing) and sends visitors to a page full of crypto exchanges, which may make people suspicious rather than reassured. If Paraa is not in the list a visitor lands on, that is worse than no button. Compliance should confirm which FIU list Paraa is on and whether pointing to it is wise. A safer alternative is to link to the MCA company lookup and the RBI Alert List instead, or add them alongside.

---

## 4. Getting your money out (withdrawal walkthrough)

**Anchor:** `#withdraw`. **Files:** `src/components/home/withdraw.tsx` (+ small client stepper), `src/lib/withdraw.ts`. Own section after How it works. Reuses the withdraw mock from the Security tile (`MockFrame`, *Example* tag, `mock-caption-v1`).

A stepper of **five steps**, previous/next plus jump pills (the pattern the owner kept in "One at a time"): 

1. **Wait for maturity** (or take the early-exit route, with its cost).
2. **Redeem**: you ask to sell your units; they sell at the next price, not today's.
3. **Money lands in your Paraa wallet.**
4. **Withdraw**: to a bank account verified in your own name (the name check is shown).
5. **It arrives in your bank.**

Each step has the same four parts: *what you do in the app* (an *Example* mock), *what happens behind it*, *how long*, and *what it costs in rupees on the worked amount*. Timing and cost come from `FACTS.maturity` and `FACTS.earlyExit`; until set they read "We haven't published this yet."

- **Worked example** for ₹1,00,000, shown as two tabs with equal weight: "If it ended flat" (default) and "If it fell 10%". The figure at the end of step 5 is what reaches the bank. This reuses `fees.ts`, so it always agrees with the fee receipt.
- **"What can slow it down"**: name on the bank account doesn't match, KYC incomplete, bank holiday, the maturity date. No invented hours or days.
- **Later, when data exists:** a dated line "Median time from withdraw to bank, last 90 days: N working days, from our records." Do not add until real.
- The existing line "There's no shortcut back" (`no-shortcut-v1`) stays at the top.

**Needs from the owner:** maturity period; early-exit rule and cost; how long a redemption and a bank transfer take; withdrawal limits and fees.

---

## Cross-cutting
- **Copy review:** all new strings must pass R1 (banned words, including "best", "safe", "insured") and R9 (headlines ≤ 20 words, define terms on first use). New disclosures are components with `data-disclosure-id`s in `src/content/disclosures.tsx` (R15), not pasted text.
- **Accessibility:** native controls, live-region summaries for calculator results, no motion-only information, reduced-motion shows the final state; axe must report 0 violations at 320/390/768/1024/1440, as for earlier rounds.
- **Nav and footer:** add `#withdraw`, `#fees`, `#check-us` to the nav data (`src/lib/nav.ts`) and the footer's "Check us" column, as the sections ship.
- **Page length:** four new sections lengthen a long page. If it grows too far, fold Fees into Run the numbers as a second block and Check us into the footer area.

## Build order
1. `fees.ts` + tests and the receipt (everything else reuses it).
2. Withdrawal walkthrough (mostly existing parts).
3. Fees UI with the comparison.
4. Custody ledger.
5. Check us (after the FIU question is settled).

## Owner inputs checklist
Fee schedule · maturity and early-exit terms · withdrawal timings and limits · custody holders (name, country, regulator, number, lookup link) · benchmark figures with dates and sources · FIU-IND registration number and the exact page to link to · CIN, grievance officer, escalation route · Compliance sign-off on competitor-category comparison.
