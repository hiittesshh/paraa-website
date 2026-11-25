import { test } from "node:test";
import assert from "node:assert/strict";
import { CUSTODY_HOPS, isRenderableHop, ledgerHops, type CustodyHop } from "./custody.ts";
import { EXAMPLE_CUSTODY_HOPS } from "./custody-examples.ts";

const real: CustodyHop = {
  where: "Somewhere",
  holder: "A Holder Ltd",
  country: "India",
  role: "Holds a thing",
  regulator: "A Regulator",
  registrationNumber: "R-1",
  lookupUrl: "https://regulator.example/lookup",
  step: "add",
};

test("production ships no custody hops until the owner supplies them", () => {
  assert.equal(CUSTODY_HOPS, null);
  assert.equal(ledgerHops(CUSTODY_HOPS), null);
});

test("a complete hop is renderable", () => {
  assert.equal(isRenderableHop(real), true);
});

test("a hop missing entity, role, regulator, number or link is not renderable", () => {
  for (const key of ["holder", "role", "regulator", "registrationNumber", "lookupUrl"] as const) {
    assert.equal(isRenderableHop({ ...real, [key]: "  " }), false, key);
  }
});

test("the lookup link must be https", () => {
  assert.equal(isRenderableHop({ ...real, lookupUrl: "http://x.example" }), false);
  assert.equal(isRenderableHop({ ...real, lookupUrl: "not a url" }), false);
});

test("the step must be one of the five holder steps", () => {
  for (const step of ["verify", "add", "invest", "redeem", "withdraw"] as const) {
    assert.equal(isRenderableHop({ ...real, step }), true, step);
  }
  assert.equal(isRenderableHop({ ...real, step: "matures" as unknown as CustodyHop["step"] }), false);
  assert.equal(isRenderableHop({ ...real, step: "" as unknown as CustodyHop["step"] }), false);
});

test("example hops are rejected in production and accepted only when allowed", () => {
  assert.equal(ledgerHops(EXAMPLE_CUSTODY_HOPS), null);
  assert.equal(ledgerHops(EXAMPLE_CUSTODY_HOPS, { allowExample: true }), EXAMPLE_CUSTODY_HOPS);
});

test("one incomplete hop removes the whole ledger", () => {
  assert.equal(ledgerHops([real, { ...real, regulator: "" }]), null);
  assert.deepEqual(ledgerHops([real, real]), [real, real]);
  assert.equal(ledgerHops([]), null);
});
