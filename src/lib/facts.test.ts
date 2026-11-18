import { test } from "node:test";
import assert from "node:assert/strict";
import { FACTS, factOr, factsOr } from "./facts.ts";

test("a supplied fact is used as written", () => {
  assert.equal(factOr("From ₹500.", "fallback"), "From ₹500.");
});

test("null, empty and blank facts fall back", () => {
  assert.equal(factOr(null, "fallback"), "fallback");
  assert.equal(factOr("", "fallback"), "fallback");
  assert.equal(factOr("   ", "fallback"), "fallback");
});

test("factsOr joins only the facts supplied, in order", () => {
  assert.equal(factsOr(["Three years.", "A fee applies."], "fallback"), "Three years. A fee applies.");
  assert.equal(factsOr([null, " A fee applies. "], "fallback"), "A fee applies.");
});

test("factsOr falls back when no fact is supplied", () => {
  assert.equal(factsOr([null, "", "  "], "fallback"), "fallback");
  assert.equal(factsOr([], "fallback"), "fallback");
});

test("the second basket's facts exist and are unpublished until the owner supplies them", () => {
  assert.equal(FACTS.basket2Maturity, null);
  assert.equal(FACTS.basket2EarlyExit, null);
});
