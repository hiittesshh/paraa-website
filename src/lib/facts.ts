// Facts about the product that only the owner can supply. Each is a `string | null`: null means "not decided
// yet". The owner fills a value in here (plain words, one or two sentences, with the figure and its unit) and
// the FAQ (src/components/home/faq.tsx) shows it on the next build. Until then the FAQ answer says plainly
// that we haven't published it yet. Do not put a figure here that the company has not confirmed. Fees, if
// filled, must follow rulebook R7 (in rupees, on a real amount).
export type FactKey =
  | "minimumAmount"
  | "fees"
  | "maturity"
  | "earlyExit"
  | "custody"
  | "basket2Maturity"
  | "basket2EarlyExit";

export const FACTS: Record<FactKey, string | null> = {
  /** The smallest amount you can invest. */
  minimumAmount: null,
  /** Every fee and charge, in rupees on a real amount. */
  fees: null,
  /** How long an investment takes to mature (how long money is locked in). */
  maturity: null,
  /** What happens, and what it costs, if you want money out before maturity. */
  earlyExit: null,
  /** Who holds the money, and where. */
  custody: null,
  // The debt and arbitrage basket has its own terms. `maturity` and `earlyExit` above are for the US stocks, gold and
  // crude oil basket; these two have the same meaning for the second basket. Nothing is known yet, so both are null.
  /** How long an investment in the debt and arbitrage basket takes to mature. */
  basket2Maturity: null,
  /** What happens, and what it costs, if you want money out of the debt and arbitrage basket before maturity. */
  basket2EarlyExit: null,
};

/** The fact when the owner has supplied it, otherwise the fallback. Empty or blank counts as not supplied. */
export function factOr<T>(value: string | null, fallback: T): string | T {
  return value !== null && value.trim() !== "" ? value : fallback;
}

/** The supplied facts joined with a space, in order, skipping any not supplied; the fallback when none is. */
export function factsOr<T>(values: readonly (string | null)[], fallback: T): string | T {
  const given = values.filter((v): v is string => v !== null && v.trim() !== "").map((v) => v.trim());
  return given.length > 0 ? given.join(" ") : fallback;
}
