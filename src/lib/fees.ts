// The fee schedule and the receipt maths (design-trust-features.md section 1; rulebook R5, R7, R10).
//
// Every fee is `number | null`: null means the owner has not supplied it. In production every field is null, so
// `feeReceipt` returns null and nothing is shown. Percentages are fractions (0.005 is 0.5%). The maths runs at
// full precision; rounding happens only when a figure is shown (lib/format.ts). Fill the fields in FEES when the
// owner confirms them; never put a guessed number there.

export type FeeSchedule = {
  /** Converting rupees to dollars when money goes in, as a fraction of the amount paid in. */
  conversionIn: number | null;
  /** Any entry fee, as a fraction of the amount paid in. */
  entryFee: number | null;
  /** Management fee a year, as a fraction of the average value over the period, accrued monthly. */
  managementPerYear: number | null;
  /** Performance fee, as a fraction of the gain after the management fee. Nothing is charged on a loss. */
  performanceOnGain: number | null;
  /** Early-exit charge, as a fraction of the value at exit. Applies only when the months held are fewer than the next field. */
  earlyExitFee: number | null;
  /** The months an early-exit charge applies for: held for fewer months than this, the charge applies. */
  earlyExitUnderMonths: number | null;
  /** Converting dollars back to rupees when money comes out, as a fraction of the value at that point. */
  conversionOut: number | null;
};

/** The production schedule. All null until the owner supplies it. */
export const FEES: FeeSchedule = {
  conversionIn: null,
  entryFee: null,
  managementPerYear: null,
  performanceOnGain: null,
  earlyExitFee: null,
  earlyExitUnderMonths: null,
  conversionOut: null,
};

/**
 * ILLUSTRATIVE ONLY. Invented numbers that show how the receipt works; they are not Paraa's fees. Used only in
 * prototype mode (?prototypes), always beside an Example tag, and never in production. The shape follows the
 * illustrative schedule in docs/content-rules.md section 0.4, plus a cautious performance fee.
 */
export const EXAMPLE_FEES: FeeSchedule = {
  conversionIn: 0.005,
  entryFee: 0,
  managementPerYear: 0.015,
  performanceOnGain: 0.1,
  earlyExitFee: 0.01,
  earlyExitUnderMonths: 12,
  conversionOut: 0.005,
};

/** True when every fee is supplied. */
export function feesSupplied(fees: FeeSchedule): boolean {
  return Object.values(fees).every((v) => v !== null && Number.isFinite(v) && v >= 0);
}

export type FeeLineKey = "conversionIn" | "entry" | "management" | "performance" | "earlyExit" | "conversionOut";

export type FeeLine = { key: FeeLineKey; label: string; amount: number };

export type FeeReceipt = {
  amount: number;
  months: number;
  assumedReturn: number;
  /** One line per charge, in rupees. The early-exit line is present only when it applies. */
  lines: FeeLine[];
  /** The sum of the lines, at full precision. Round only when shown. */
  total: number;
  /** What reaches the bank after the basket's assumed return and every charge, at full precision. */
  finalValue: number;
};

/**
 * What the charges come to on `amount` held for `months`, if the basket's value changes by `assumedReturn` over
 * the whole period (a fraction: 0 is flat, -0.1 is a fall of 10%, before fees). Returns null unless every fee is
 * supplied and the inputs are usable.
 *
 * Order, at full precision: conversion and entry fee come off the amount paid in; the rest is invested and moves
 * by the assumed return; the management fee accrues on the average of the starting and ending value; the
 * performance fee takes its share of any gain after that; the early-exit charge applies if the months held are
 * under the limit; the conversion back to rupees comes off last.
 */
export function feeReceipt(
  amount: number,
  months: number,
  assumedReturn: number,
  fees: FeeSchedule,
): FeeReceipt | null {
  if (!feesSupplied(fees)) return null;
  if (![amount, months, assumedReturn].every(Number.isFinite) || amount <= 0 || months <= 0 || assumedReturn <= -1) {
    return null;
  }
  const f = fees as { [K in keyof FeeSchedule]: number };

  const conversionIn = amount * f.conversionIn;
  const entry = amount * f.entryFee;
  const invested = amount - conversionIn - entry;
  const grown = invested * (1 + assumedReturn);

  const management = ((invested + grown) / 2) * f.managementPerYear * (months / 12);
  const afterManagement = grown - management;
  const performance = Math.max(0, afterManagement - invested) * f.performanceOnGain;
  const afterPerformance = afterManagement - performance;

  const earlyExit = months < f.earlyExitUnderMonths ? afterPerformance * f.earlyExitFee : null;
  const beforeOut = afterPerformance - (earlyExit ?? 0);
  const conversionOut = beforeOut * f.conversionOut;
  const finalValue = beforeOut - conversionOut;

  const lines: FeeLine[] = [
    { key: "conversionIn", label: "Rupees to dollars, money in", amount: conversionIn },
    { key: "entry", label: "Entry fee", amount: entry },
    { key: "management", label: "Management fee", amount: management },
    { key: "performance", label: "Performance fee", amount: performance },
    ...(earlyExit === null ? [] : [{ key: "earlyExit" as const, label: "Early-exit charge", amount: earlyExit }]),
    { key: "conversionOut", label: "Dollars to rupees, money out", amount: conversionOut },
  ];
  const total = lines.reduce((sum, line) => sum + line.amount, 0);

  return { amount, months, assumedReturn, lines, total, finalValue };
}

export type FeePiece = { key: FeeLineKey; label: string; amount: number; share: number };

export type FeeSplit = {
  /** What you put in. */
  amount: number;
  /** What the market move added (+) or took (−), in rupees, at full precision. */
  market: number;
  /** All charges (the receipt's total). */
  total: number;
  /** The receipt's final value. */
  finalValue: number;
  /** Every receipt line, in receipt order, including ₹0 lines. share is of total charges (0..1); all 0 when total is 0. */
  pieces: FeePiece[];
};

/** Splits a receipt into what you put in, what the market did, and each charge's share of the charges. */
export function feeSplit(receipt: FeeReceipt): FeeSplit {
  const amountOf = (key: FeeLineKey) => receipt.lines.find((l) => l.key === key)?.amount ?? 0;
  const invested = receipt.amount - amountOf("conversionIn") - amountOf("entry");
  const market = invested * receipt.assumedReturn;
  const pieces = receipt.lines.map((l) => ({
    key: l.key,
    label: l.label,
    amount: l.amount,
    share: receipt.total > 0 ? l.amount / receipt.total : 0,
  }));
  return { amount: receipt.amount, market, total: receipt.total, finalValue: receipt.finalValue, pieces };
}
