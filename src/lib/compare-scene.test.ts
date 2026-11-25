import { test } from "node:test";
import assert from "node:assert/strict";
import { EXAMPLE_OPTIONS, PRODUCTION_OPTIONS, optionCost, paraaCost, sceneReady } from "./compare-scene.ts";
import { EXAMPLE_FEES, FEES, feeReceipt } from "./fees.ts";

const byId = (id: string) => EXAMPLE_OPTIONS.find((o) => o.id === id)!;

test("production is not ready: no sourced competitor figures", () => {
  assert.equal(sceneReady(PRODUCTION_OPTIONS), false);
});

test("the example options are ready", () => {
  assert.equal(sceneReady(EXAMPLE_OPTIONS), true);
});

test("a missing catch makes the scene not ready", () => {
  const broken = EXAMPLE_OPTIONS.map((o) => (o.id === "ix" ? { ...o, catch: null } : o));
  assert.equal(sceneReady(broken), false);
});

test("paraaCost is the receipt's total on ₹1,00,000 over 12 months, flat", () => {
  assert.equal(paraaCost(EXAMPLE_FEES), feeReceipt(1_00_000, 12, 0, EXAMPLE_FEES)!.total);
  assert.equal(paraaCost(FEES), null);
});

test("optionCost: fixed-interest 0, index fund 500, Paraa from the fees", () => {
  assert.equal(optionCost(byId("fx"), EXAMPLE_FEES), 0);
  assert.equal(optionCost(byId("ix"), EXAMPLE_FEES), 500);
  assert.equal(optionCost(byId("pa"), EXAMPLE_FEES), paraaCost(EXAMPLE_FEES));
  assert.equal(optionCost(byId("pa"), FEES), null);
});

test("the words bank, FD and fixed deposit appear in no string of the options", () => {
  for (const options of [EXAMPLE_OPTIONS, PRODUCTION_OPTIONS]) {
    for (const o of options) {
      const strings = [o.name, o.sub, o.chargeNote, o.open, o.tax, o.catch, ...o.moves].filter((s): s is string => s !== null);
      for (const s of strings) {
        assert.doesNotMatch(s, /bank/i, s);
        assert.doesNotMatch(s, /\bfd\b/i, s);
        assert.doesNotMatch(s, /fixed deposit/i, s);
      }
    }
  }
});
