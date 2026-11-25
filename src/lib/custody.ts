// Who holds the money at each journey step (design-trust-features.md section 2). Data for the journey (lib/journey.ts).
//
// CUSTODY_HOPS is null until the owner supplies every holder. Fill it in as an array of hops, in the order the money
// moves. A hop needs a real entity, role, regulator, registration number and lookup link (R6); the ledger renders
// only when EVERY hop passes, because leaving a holder out of "follow your money" would misstate the path. No safety
// words (R1) in any line. Never put an example in here.

/** The journey steps a holder can be responsible for ("matures" has no holder). */
export type CustodyStep = "verify" | "add" | "invest" | "redeem" | "withdraw";

const CUSTODY_STEPS: readonly string[] = ["verify", "add", "invest", "redeem", "withdraw"];

export type CustodyHop = {
  /** Where the money is, in a few words: "Your bank", "Paraa wallet". */
  where: string;
  /** The holder's legal name, as on the regulator's record. */
  holder: string;
  /** The holder's country. */
  country: string;
  /** What the holder does, in one line: "Holds the fund's assets". */
  role: string;
  /** The regulator that registers the holder. */
  regulator: string;
  /** The holder's registration number with that regulator. */
  registrationNumber: string;
  /** The regulator's own lookup page for that holder (https). */
  lookupUrl: string;
  /** Which journey step this holder is responsible for. */
  step: CustodyStep;
  /** True only on the invented hops used in ?prototypes mode. Never renderable in production. */
  isExample?: true;
};

/** Production data: null until the owner supplies every holder. */
export const CUSTODY_HOPS: readonly CustodyHop[] | null = null;

const filled = (s: unknown): s is string => typeof s === "string" && s.trim() !== "";

function isHttpsUrl(s: unknown): boolean {
  if (!filled(s)) return false;
  try {
    return new URL(s).protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * A hop can be shown only when its entity, role, regulator, number and lookup link are all real. An example hop is
 * never real: it passes only with `allowExample`, which the ?prototypes view sets.
 */
export function isRenderableHop(hop: CustodyHop, { allowExample = false }: { allowExample?: boolean } = {}): boolean {
  if (hop.isExample && !allowExample) return false;
  return (
    filled(hop.where) &&
    filled(hop.holder) &&
    filled(hop.country) &&
    filled(hop.role) &&
    filled(hop.regulator) &&
    filled(hop.registrationNumber) &&
    isHttpsUrl(hop.lookupUrl) &&
    CUSTODY_STEPS.includes(hop.step)
  );
}

/** The hops to show, or null when there are none or any is incomplete (the whole ledger then stays absent). */
export function ledgerHops(
  hops: readonly CustodyHop[] | null,
  options?: { allowExample?: boolean },
): readonly CustodyHop[] | null {
  if (!hops || hops.length === 0) return null;
  return hops.every((h) => isRenderableHop(h, options)) ? hops : null;
}
