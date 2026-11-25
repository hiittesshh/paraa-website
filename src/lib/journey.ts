// The one journey (docs/plans/rupee-journey-waterfall.md section 2): the six steps as data, who holds the money at
// each, and what each costs, read from the fee receipt (lib/fees.ts) so the journey always agrees with the fee
// calculator. Timings come from the owner: "matures" takes FACTS.maturity and FACTS.earlyExit (lib/facts.ts); the
// other timings are null until the owner supplies them. A null is shown as NOT_PUBLISHED. Nothing is invented.
import type { CustodyHop } from "./custody.ts";
import { feeReceipt, feeSplit, type FeeLineKey, type FeeReceipt, type FeeSchedule } from "./fees.ts";

export const WORKED_AMOUNT = 1_00_000;
export const WORKED_MONTHS = 12;

export const NOT_PUBLISHED = "We haven’t published this yet.";

export type JourneyStepId = "verify" | "add" | "invest" | "matures" | "redeem" | "withdraw";

export type JourneyStep = {
  id: JourneyStepId;
  title: string;
  /** What you own after this step, no amounts. */
  owns: string;
  /** How long it takes, in the owner's words; null until supplied. */
  timing: string | null;
  /** Only on "matures": the early-exit terms. */
  earlyExit?: string | null;
  /** The fee-receipt lines whose rupees belong to this step. */
  costKeys: readonly FeeLineKey[];
  /** Words after the rupee figure. */
  costLabel: string;
  /** Only on "withdraw". */
  slowDowns?: readonly string[];
};

const blank = (s: string | null | undefined): string | null => (s && s.trim() !== "" ? s : null);

export function journeySteps(facts: { maturity: string | null; earlyExit: string | null }): JourneyStep[] {
  return [
    {
      id: "verify",
      title: "Verify your identity",
      owns: "Rupees in your bank account",
      timing: null,
      costKeys: [],
      costLabel: "no charge in our fee schedule",
    },
    {
      id: "add",
      title: "Add money",
      owns: "Rupees in your Paraa wallet",
      timing: null,
      costKeys: ["conversionIn", "entry"],
      costLabel: "rupees to dollars and entry fee",
    },
    {
      id: "invest",
      title: "Invest",
      owns: "Units of the basket, valued in US dollars",
      timing: null,
      costKeys: ["management", "performance"],
      costLabel: "management and performance fees over 12 months",
    },
    {
      id: "matures",
      title: "Matures",
      owns: "Units of the basket",
      timing: blank(facts.maturity),
      earlyExit: blank(facts.earlyExit),
      costKeys: ["earlyExit"],
      costLabel: "early-exit charge",
    },
    {
      id: "redeem",
      title: "Redeem",
      owns: "Rupees in your Paraa wallet",
      timing: null,
      costKeys: ["conversionOut"],
      costLabel: "dollars back to rupees",
    },
    {
      id: "withdraw",
      title: "Withdraw",
      owns: "Rupees in your bank account",
      timing: null,
      costKeys: [],
      costLabel: "no charge in our fee schedule",
      slowDowns: [
        "The name on the bank account doesn’t match yours.",
        "Your KYC (the identity check) isn’t complete.",
        "A bank holiday falls in between.",
        "The maturity date hasn’t come yet.",
      ],
    },
  ];
}

/** Holders for a step, in hop order. [] when hops is null. "matures" has none. */
export function stepHolders(hops: readonly CustodyHop[] | null, id: JourneyStepId): CustodyHop[] {
  if (!hops || id === "matures") return [];
  return hops.filter((h) => h.step === id);
}

const COST_KEYS: Record<JourneyStepId, readonly FeeLineKey[]> = {
  verify: [],
  add: ["conversionIn", "entry"],
  invest: ["management", "performance"],
  matures: ["earlyExit"],
  redeem: ["conversionOut"],
  withdraw: [],
};

const ORDER: readonly JourneyStepId[] = ["verify", "add", "invest", "matures", "redeem", "withdraw"];

/**
 * Rupees charged at this step. Steps with no cost keys return 0. A step with cost keys, none of which appear in the
 * receipt (early exit when held long enough), returns null, so the UI can say there is no such charge.
 */
export function stepCost(receipt: FeeReceipt, id: JourneyStepId): number | null {
  const keys = COST_KEYS[id];
  if (keys.length === 0) return 0;
  const lines = receipt.lines.filter((l) => keys.includes(l.key));
  return lines.length === 0 ? null : lines.reduce((sum, l) => sum + l.amount, 0);
}

/**
 * Balance after each step: the amount, plus the market move from "invest" onward, minus the charges so far.
 * "withdraw" is the receipt's final value.
 */
export function journeyBalances(receipt: FeeReceipt): Record<JourneyStepId, number> {
  const { market } = feeSplit(receipt);
  const out = {} as Record<JourneyStepId, number>;
  let charged = 0;
  let marketIn = 0;
  for (const id of ORDER) {
    if (id === "invest") marketIn = market;
    charged += stepCost(receipt, id) ?? 0;
    out[id] = receipt.amount + marketIn - charged;
  }
  out.withdraw = receipt.finalValue;
  return out;
}

/** The worked receipt: WORKED_AMOUNT for WORKED_MONTHS at assumedReturn, or null while fees aren’t supplied. */
export function workedReceipt(fees: FeeSchedule, assumedReturn = 0): FeeReceipt | null {
  return feeReceipt(WORKED_AMOUNT, WORKED_MONTHS, assumedReturn, fees);
}
