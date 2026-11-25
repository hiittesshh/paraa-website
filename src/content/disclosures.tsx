// The disclosure registry (spec §4.21, rulebook R15). Every disclaimer or limit sentence on the site
// renders from here and nowhere else, through <Disclosure id="…" /> (src/components/ui/disclosure.tsx).
// Text is word for word from the approved spec. Changing a sentence means a new id (bump the -vN),
// so a reviewer can see what changed and where it shows.
//
// Each entry returns inline content (text, <strong>, <abbr>), never a block element, so it can sit
// inside a <p>, a <span> or a <div>.
import type { ReactNode } from "react";
import { FIU_REG_NO } from "@/lib/links";

export type DisclosureContext = {
  /** The FIU-IND registration number, or null while unsupplied. */
  fiuRegNo: string | null;
};

export const DEFAULT_DISCLOSURE_CONTEXT: DisclosureContext = { fiuRegNo: FIU_REG_NO };

export type DisclosureId =
  | "global-risk-v3"
  | "fiu-registration-v1"
  | "asci-vda-v1"
  | "fiu-cell-v1"
  | "withdraw-cell-v1"
  | "risk-cell-v1"
  | "mock-caption-v1"
  | "basket-example-v1"
  | "rupee-both-v1"
  | "rupee-chart-v1"
  | "scenarios-v1"
  | "whatif-foot-v1"
  | "tax-foot-v1"
  | "ca-paid-v1"
  | "otp-v1"
  | "no-shortcut-v1"
  | "fees-tax-v1"
  | "fees-assumption-v1"
  | "fees-example-v1"
  | "compare-foot-v1"
  | "compare-example-v1"
  | "compare-foot-v2"
  | "journey-worked-v1"
  | "journey-example-v1"
  | "withdraw-slow-v1"
  | "fiu-band-v1"
  | "lose-money-v2"
  | "hold-units-cell-v1"
  | "otp-cell-v1"
  | "risk-usgo-v1"
  | "risk-debtarb-v1"
  | "not-advice-v1";

export const DISCLOSURES: Record<DisclosureId, (ctx: DisclosureContext) => ReactNode> = {
  // Hero B (prototype v2, review 2), word for word from the v2 registry.
  "lose-money-v2": () => (
    <>
      <strong>You can lose money.</strong> The funds, gold and oil in every basket can fall in price.
    </>
  ),
  "hold-units-cell-v1": () => <>A unit follows its basket’s value. It isn’t a share in a fund, or a claim on gold or oil.</>,
  "otp-cell-v1": () => <>Not by call, not by message. Anyone who asks isn’t us.</>,

  // What you're buying, "What can go wrong" on the two basket cards. Draft, pending legal review.
  "risk-usgo-v1": () => (
    <>
      You can lose money. Shares, gold and oil can all fall together. A stronger rupee lowers your value in rupees; a
      weaker one raises it. Nobody can promise you a result.
    </>
  ),
  // Draft, pending legal review.
  "risk-debtarb-v1": () => (
    <>
      You can lose money. Debt funds fall when interest rates rise, or if a borrower doesn’t repay. Arbitrage funds can
      gain very little, or fall. Nobody can promise you a result.
    </>
  ),
  // Under the two basket cards, once. Draft, pending legal review.
  "not-advice-v1": () => <>This isn’t personal advice.</>,

  // Footer (owner-protected, unchanged).
  "global-risk-v3": () => (
    <>
      <strong>Investing involves risk, including the loss of money you invest.</strong> The basket invests in US stocks,
      gold and crude oil through derivative contracts and is valued in US dollars, so changes in the rupee affect its value
      in both directions. Past performance doesn’t predict future results; examples on this site are for illustration
      only. Tax information is general; your CA will confirm your own. Your CA may be paid by Paraa Capital. Nothing on
      this site is personal investment advice.
    </>
  ),

  // Footer.
  "fiu-registration-v1": ({ fiuRegNo }) => (
    <>
      <strong>Paraa Capital is registered with FIU-IND{fiuRegNo ? ` (Reg. no. ${fiuRegNo})` : ""}.</strong> This
      registration is for anti-money-laundering reporting. It doesn’t mean any government body has approved or recommends
      this investment.
    </>
  ),

  // Footer only, verbatim (rulebook R14: ASCI's mandated wording).
  "asci-vda-v1": () => (
    <>
      Crypto products and NFTs are unregulated and can be highly risky. There may be no regulatory recourse for any loss
      from such transactions.
    </>
  ),

  // Hero facts row, cell 1.
  "fiu-cell-v1": () => <>For anti-money-laundering reporting. This isn’t approval of this investment.</>,

  // Hero facts row, cell 3 (v1.1, B1: the withdrawal claim carries its maturity limit).
  "withdraw-cell-v1": () => <>In rupees, to a bank account in your name, after your investment matures.</>,

  // Hero facts row, cell 2.
  "risk-cell-v1": () => <>You hold units of the basket, not the shares, gold or oil.</>,

  // Under every MockFrame.
  "mock-caption-v1": () => <>An illustration, not a screenshot of the app or a real account.</>,

  // Basket, beside the ExampleTag.
  "basket-example-v1": () => <>Example mix. These percentages are an example.</>,

  // What-if, the rupee slider's hint.
  "rupee-both-v1": () => <>A weaker rupee raises your investment’s rupee value. A stronger rupee lowers it.</>,

  // What a dollar cost in rupees (#rupee), under the chart. Draft, pending legal review.
  "rupee-chart-v1": () => (
    <>The rupee weakened in most of these years, but not all of them, and the past doesn’t tell you what it will do next.</>
  ),

  // What-if, under the scenario chips.
  "scenarios-v1": () => <>Made-up scenarios on an example mix. Not a forecast, and not the basket’s past returns.</>,

  // What-if result footnote.
  "whatif-foot-v1": () => <>Example only, before fees and tax.</>,

  // Tax result footnote.
  "tax-foot-v1": () => (
    <>
      Estimate only. It assumes profit is taxed as business income at your slab, and leaves out surcharge and rebates. If
      the basket counts as a virtual digital asset, tax is a flat 30% plus cess, whatever your slab.
    </>
  ),

  // Ask a CA; FAQ "Who reads my question?".
  "ca-paid-v1": () => <>Your CA may be paid by us.</>,

  // Run the fees: under the receipt, beside the assumed-return slider, and under the comparison. Draft, pending
  // legal review. The example line shows only in prototype mode (?prototypes).
  "fees-tax-v1": () => <>Not included: tax. Your CA will confirm yours.</>,
  "fees-assumption-v1": () => (
    <>The return is an assumption you set, not a forecast. Every charge comes off whether the basket rises or falls.</>
  ),
  "fees-example-v1": () => (
    <>Example schedule. These charges are made up to show how the receipt works. They aren’t Paraa’s fees.</>
  ),
  "compare-foot-v1": () => (
    <>
      Options are in a fixed order, not ranked. Each answer carries its date and source. “Not shown” means we hold no
      sourced figure.
    </>
  ),

  // Where would your ₹1,00,000 sit? (#compare): the example line (prototype mode only) and the footer line.
  "compare-example-v1": () => (
    <>Example figures, made up to show how this works. They aren’t Paraa’s fees or any real product’s terms.</>
  ),
  "compare-foot-v2": () => <>Fixed order, not a ranking. No winner — each option has a catch. Your CA confirms tax.</>,

  // How it works, the one journey: under the step details, and the list of what can slow a withdrawal. Draft, pending
  // legal review. The timings themselves come from the owner (src/lib/facts.ts); none is promised here.
  "journey-worked-v1": () => (
    <>Costs are on ₹1,00,000 held for 12 months, if the basket ends flat. It isn’t a forecast, and it leaves out tax.</>
  ),
  "journey-example-v1": () => (
    <>Example holders and charges, made up to show how this works. They aren’t real firms or Paraa’s fees.</>
  ),
  "withdraw-slow-v1": () => <>Any of these can add time. We don’t promise a day or an hour.</>,

  // Footer brand column.
  "otp-v1": () => <>We never ask you to share your OTP or PIN, or to pay into a personal account.</>,

  // How it works, under the money path.
  "no-shortcut-v1": () => (
    <>There’s no shortcut back. Money you add has to be invested, mature and be redeemed before you can withdraw it.</>
  ),

  // Security band row D; FAQ "Is Paraa registered with anyone?". The first FIU-IND in body text of each of those
  // sections, so it carries <abbr> plus the gloss in words (spec §3.2).
  "fiu-band-v1": () => (
    <>
      Paraa Capital is registered with <abbr title="Financial Intelligence Unit-India">FIU-IND</abbr> (Financial
      Intelligence Unit-India) for anti-money-laundering reporting. That means we must verify customers, keep records
      and report suspicious transactions. It isn’t approval of this investment, and no authority recommends it.
    </>
  ),
};
