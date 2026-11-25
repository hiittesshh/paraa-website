// "Where would your ₹1,00,000 sit?" (#compare): the data behind the scene (docs/plans/compare-tradeoffs.md).
// Pure logic, no React. Paraa's cost is never typed in here: it comes from lib/fees.ts, so it always equals the
// journey's receipt. The words "bank" and "FD" never appear in any string below (owner rule); the fixed-interest
// option is described only by how it behaves. (Its container is drawn as a steel safe; that word stays in code.)
import { feeReceipt, type FeeSchedule } from "./fees.ts";

export type CompareOptionId = "fx" | "ix" | "pa";

export type CompareSceneOption = {
  id: CompareOptionId;
  name: string;
  /** One line under the name. */
  sub: string;
  /** What can move its value day to day; the floating tags. Empty strings are not allowed. */
  moves: readonly string[];
  /** True when the last tag is the rupee/dollar one, drawn in gold. */
  currency: boolean;
  /** The words beside the falling charge ("no yearly charge"). */
  chargeNote: string;
  /** Yearly charge as a fraction of the amount (0.005 is 0.5%). Null for pa (cost comes from fees) or when unsourced. */
  costFraction: number | null;
  /** When it opens, without the leading "Opens". */
  open: string | null;
  tax: string | null;
  catch: string | null;
  /** How hard the container trembles while picked: 0 none, 1 a little, 2 most. */
  shake: 0 | 1 | 2;
};

/** The amount on the stage. */
export const SCENE_AMOUNT = 1_00_000;

// Production: we hold no sourced competitor figures, so every figure is null and the section renders nothing.
// A real option also needs a source and an as-of date filled in beside each figure before it can ship.
export const PRODUCTION_OPTIONS: readonly CompareSceneOption[] = [
  {
    id: "fx",
    name: "A fixed-interest option",
    sub: "interest set on day one, for a term",
    moves: ["Nothing, day to day"],
    currency: false,
    chargeNote: "",
    costFraction: null,
    open: null,
    tax: null,
    catch: null,
    shake: 0,
  },
  {
    id: "ix",
    name: "An index fund",
    sub: "follows Indian shares",
    moves: ["Indian share prices"],
    currency: false,
    chargeNote: "",
    costFraction: null,
    open: null,
    tax: null,
    catch: null,
    shake: 1,
  },
  {
    id: "pa",
    name: "Paraa’s basket",
    sub: "US stocks, gold and crude oil",
    moves: ["US stocks", "Gold", "Crude oil", "₹ ↔ $"],
    currency: true,
    chargeNote: "",
    costFraction: null,
    open: null,
    tax: null,
    catch: null,
    shake: 2,
  },
];

/** ILLUSTRATIVE ONLY: made-up figures, shown only in prototype mode beside an Example tag. */
export const EXAMPLE_OPTIONS: readonly CompareSceneOption[] = [
  {
    id: "fx",
    name: "A fixed-interest option",
    sub: "interest set on day one, for a term",
    moves: ["Nothing, day to day"],
    currency: false,
    chargeNote: "no yearly charge",
    costFraction: 0,
    open: "at the end of the term you pick",
    tax: "interest taxed at your slab",
    catch: "Prices can rise faster than a rate that was set on day one. Breaking the term early cuts the interest.",
    shake: 0,
  },
  {
    id: "ix",
    name: "An index fund",
    sub: "follows Indian shares",
    moves: ["Indian share prices"],
    currency: false,
    chargeNote: "the fund’s yearly charge",
    costFraction: 0.005,
    // The mock said "in your bank"; the owner's rule bans that word, so: "in your account".
    open: "any working day · in your account 2–3 days later",
    tax: "taxed by how long you held",
    catch: "It follows Indian shares down as well as up — and it can stay down for years.",
    shake: 1,
  },
  {
    id: "pa",
    name: "Paraa’s basket",
    sub: "US stocks, gold and crude oil",
    moves: ["US stocks", "Gold", "Crude oil", "₹ ↔ $"],
    currency: true,
    chargeNote: "every charge counted, first 12 months",
    costFraction: null,
    open: "after it matures · 12 months, then 2–3 days",
    tax: "foreign-linked — ask your CA",
    catch: "The highest charges of the three, locked until maturity, and a stronger rupee lowers your rupee value.",
    shake: 2,
  },
];

const usable = (s: string | null): s is string => typeof s === "string" && s.trim() !== "";

/** True only when every option has every field usable. Paraa's cost comes separately (paraaCost). */
export function sceneReady(options: readonly CompareSceneOption[]): boolean {
  if (options.length !== 3) return false;
  return options.every((o) => {
    const textOk = usable(o.name) && usable(o.sub) && usable(o.chargeNote) && usable(o.open) && usable(o.tax) && usable(o.catch);
    const movesOk = o.moves.length > 0 && o.moves.every(usable);
    const costOk = o.id === "pa" ? true : o.costFraction !== null && Number.isFinite(o.costFraction) && o.costFraction >= 0;
    return textOk && movesOk && costOk;
  });
}

/** Paraa's charges on ₹1,00,000 over the first 12 months, if the basket ends flat; null until every fee is supplied. */
export function paraaCost(fees: FeeSchedule): number | null {
  return feeReceipt(SCENE_AMOUNT, 12, 0, fees)?.total ?? null;
}

/** The yearly cost in rupees on ₹1,00,000, or null when it isn't known. */
export function optionCost(option: CompareSceneOption, fees: FeeSchedule): number | null {
  if (option.id === "pa") return paraaCost(fees);
  return option.costFraction === null ? null : option.costFraction * SCENE_AMOUNT;
}
