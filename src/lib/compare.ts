// "Ask the same five questions of anything you're considering" (design-trust-features.md section 1).
// Categories, never company names. The order is fixed and is not sorted by cost or return (R5). Each answer is a
// cell with an as-of date and a source (R3). Production has no sourced figures yet, so every cell of the other
// categories is null and the page says "Not shown"; Paraa's own cells come from the owner's facts. The EXAMPLE data
// below is invented, used only in prototype mode (?prototypes), and always tagged Example.

export type QuestionId = "cost" | "moves" | "tieup" | "getout" | "tax";

export const QUESTIONS: readonly { id: QuestionId; label: string }[] = [
  { id: "cost", label: "What does it cost in rupees a year?" },
  { id: "moves", label: "What can move its value?" },
  { id: "tieup", label: "How long is the money tied up?" },
  { id: "getout", label: "How do you get it out?" },
  { id: "tax", label: "How is the gain taxed?" },
];

export type CompareCell = {
  /** The answer in plain words; null when no sourced answer is held ("Not shown"). */
  text: string | null;
  /** The date of the figure, as "19 Nov 2026"; null when none. */
  asOf: string | null;
  /** Where it comes from; null when none. */
  source: string | null;
  /** The yearly cost as a fraction of the amount, so the page can show it in rupees on the visitor's amount. */
  costFraction?: number | null;
};

export type CompareOption = {
  id: string;
  label: string;
  /** Paraa's own column: its cost is worked out from the fee schedule (lib/fees.ts), not held here. */
  isParaa?: true;
  cells: Record<QuestionId, CompareCell>;
};

/** What Paraa's own cells draw on: the owner's facts, each null until supplied. */
export type ParaaFacts = { maturity: string | null; earlyExit: string | null };

const NOT_PUBLISHED = "We haven’t published this yet.";
const present = (v: string | null) => (v !== null && v.trim() !== "" ? v.trim() : null);

const NONE: CompareCell = { text: null, asOf: null, source: null };
const emptyCells = (): Record<QuestionId, CompareCell> => ({
  cost: { ...NONE, costFraction: null },
  moves: { ...NONE },
  tieup: { ...NONE },
  getout: { ...NONE },
  tax: { ...NONE },
});

/** The fixed order: not sorted by cost, return or anything else. */
export const OPTION_ORDER = [
  { id: "fd", label: "Bank fixed deposit" },
  { id: "index", label: "Mutual fund (index)" },
  { id: "gold", label: "Gold" },
  { id: "debt", label: "Debt fund" },
  { id: "paraa", label: "Paraa’s international basket" },
] as const;

// Example answers. Invented, for review only. Where another option does better than Paraa on a question, the
// cell says so plainly: the visitor should reach that conclusion themselves.
const EX_DATE = "19 Nov 2026";
const EX_SOURCE = "Example, not a real source";
const ex = (text: string, costFraction?: number): CompareCell => ({
  text,
  asOf: EX_DATE,
  source: EX_SOURCE,
  ...(costFraction === undefined ? {} : { costFraction }),
});

const EXAMPLE: Record<string, Record<QuestionId, CompareCell>> = {
  fd: {
    cost: ex("No yearly charge to you.", 0),
    moves: ex("The interest rate is fixed when you deposit. Prices can rise faster than it does."),
    tieup: ex("You pick the term. You know the end date from the start."),
    getout: ex("Break it early and the bank usually cuts the interest."),
    tax: ex("Interest counts as income and is taxed at your slab."),
  },
  index: {
    cost: ex("A yearly fund charge, taken from the fund’s value.", 0.005),
    moves: ex("Follows Indian shares. It can fall, and stay down for years."),
    tieup: ex("No fixed term."),
    getout: ex("Sell on a working day. The money reaches your bank a few working days later."),
    tax: ex("Taxed by how long you held. Your CA will confirm yours."),
  },
  gold: {
    cost: ex("A fund charge, or making and storage costs for physical gold.", 0.01),
    moves: ex("Follows the gold price in rupees. It can fall."),
    tieup: ex("No fixed term."),
    getout: ex("Sell on a working day. You get the price of the day, less costs."),
    tax: ex("Taxed by how long you held. Your CA will confirm yours."),
  },
  debt: {
    cost: ex("A yearly fund charge, taken from the fund’s value.", 0.007),
    moves: ex("Falls when interest rates rise, or if a borrower doesn’t repay."),
    tieup: ex("No fixed term, though some funds charge if you sell early."),
    getout: ex("Sell on a working day. The money reaches your bank a few working days later."),
    tax: ex("Taxed at your slab. Your CA will confirm yours."),
  },
};

const PARAA_MOVES =
  "US stocks, gold and crude oil, held in US dollars. All three can fall together. A weaker rupee raises your value in rupees; a stronger rupee lowers it.";
const PARAA_TAX = "Gains on foreign-linked assets can be taxed differently from Indian ones. Your CA will confirm yours.";

function paraaCells(facts: ParaaFacts, example: boolean): Record<QuestionId, CompareCell> {
  const asOf = example ? EX_DATE : null;
  const source = example ? EX_SOURCE : "Paraa’s own published terms";
  const cell = (text: string): CompareCell => ({ text, asOf, source });
  return {
    // Worked out from the visitor's amount and the fee schedule: the page fills it in.
    cost: { text: null, asOf, source, costFraction: null },
    moves: cell(PARAA_MOVES),
    tieup: cell(present(facts.maturity) ?? NOT_PUBLISHED),
    getout: cell(present(facts.earlyExit) ?? NOT_PUBLISHED),
    tax: cell(PARAA_TAX),
  };
}

/**
 * The options in their fixed order. `example` brings in the invented example answers for the other categories
 * (prototype mode); without it their cells are all null and the page shows "Not shown".
 */
export function compareOptions({ example, facts }: { example: boolean; facts: ParaaFacts }): CompareOption[] {
  return OPTION_ORDER.map(({ id, label }) =>
    id === "paraa"
      ? { id, label, isParaa: true as const, cells: paraaCells(facts, example) }
      : { id, label, cells: example ? EXAMPLE[id] : emptyCells() },
  );
}
