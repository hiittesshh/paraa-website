import { test } from "node:test";
import assert from "node:assert/strict";
import { EXAMPLE_CUSTODY_HOPS } from "./custody-examples.ts";
import { EXAMPLE_FEES, FEES, feeReceipt } from "./fees.ts";
import {
  WORKED_AMOUNT,
  WORKED_MONTHS,
  journeyBalances,
  journeySteps,
  stepCost,
  stepHolders,
  workedReceipt,
  type JourneyStepId,
} from "./journey.ts";

const facts = { maturity: "Matures after 12 months.", earlyExit: "Leave early for a 1% charge." };
const ids: JourneyStepId[] = ["verify", "add", "invest", "matures", "redeem", "withdraw"];

test("steps come in journey order", () => {
  assert.deepEqual(journeySteps(facts).map((s) => s.id), ids);
});

test("matures picks up the owner's facts; blank facts count as null", () => {
  const m = journeySteps(facts).find((s) => s.id === "matures")!;
  assert.equal(m.timing, facts.maturity);
  assert.equal(m.earlyExit, facts.earlyExit);
  const b = journeySteps({ maturity: "  ", earlyExit: "" }).find((s) => s.id === "matures")!;
  assert.equal(b.timing, null);
  assert.equal(b.earlyExit, null);
});

test("only withdraw lists what can slow it down", () => {
  const steps = journeySteps(facts);
  assert.equal(steps.find((s) => s.id === "withdraw")!.slowDowns!.length, 4);
  assert.ok(steps.filter((s) => s.id !== "withdraw").every((s) => s.slowDowns === undefined));
});

test("holders for a step come in hop order, and matures has none", () => {
  assert.equal(stepHolders(EXAMPLE_CUSTODY_HOPS, "add").length, 2);
  assert.deepEqual(stepHolders(EXAMPLE_CUSTODY_HOPS, "matures"), []);
  assert.equal(stepHolders(EXAMPLE_CUSTODY_HOPS, "redeem").length, 1);
  assert.deepEqual(stepHolders(null, "add"), []);
});

test("balances never rise for a flat basket", () => {
  const b = journeyBalances(workedReceipt(EXAMPLE_FEES)!);
  let prev = Infinity;
  for (const id of ids) {
    assert.ok(b[id] <= prev, id);
    prev = b[id];
  }
  assert.equal(b.verify, WORKED_AMOUNT);
});

test("the withdraw balance is the receipt's final value", () => {
  for (const ret of [0, -0.1, 0.1]) {
    const r = workedReceipt(EXAMPLE_FEES, ret)!;
    assert.equal(journeyBalances(r).withdraw, r.finalValue, String(ret));
  }
  const early = feeReceipt(WORKED_AMOUNT, 6, 0, EXAMPLE_FEES)!;
  assert.ok(early.lines.some((l) => l.key === "earlyExit"));
  assert.equal(journeyBalances(early).withdraw, early.finalValue);
});

test("the balance after the last charge matches the final value when the market moved", () => {
  for (const ret of [-0.1, 0.1]) {
    const r = workedReceipt(EXAMPLE_FEES, ret)!;
    assert.ok(Math.abs(journeyBalances(r).redeem - r.finalValue) < 1e-9);
  }
});

test("no worked receipt while the fees are not supplied", () => {
  assert.equal(workedReceipt(FEES), null);
  assert.equal(workedReceipt(EXAMPLE_FEES)!.months, WORKED_MONTHS);
});

test("step costs come from the receipt", () => {
  const r = workedReceipt(EXAMPLE_FEES)!;
  assert.equal(stepCost(r, "verify"), 0);
  assert.equal(stepCost(r, "withdraw"), 0);
  assert.equal(stepCost(r, "matures"), null);
  const sum = (["add", "invest", "redeem"] as const).reduce((s, id) => s + stepCost(r, id)!, 0);
  assert.ok(Math.abs(sum - r.total) < 1e-9);
  const early = feeReceipt(WORKED_AMOUNT, 6, 0, EXAMPLE_FEES)!;
  assert.ok(stepCost(early, "matures")! > 0);
});
