// Run with: npm test  (Node's built-in test runner with native TypeScript stripping)
import { test } from "node:test";
import assert from "node:assert/strict";
import { formatINR } from "./format.ts";
import { splitRupee } from "./rupee-sign.ts";

test("the rupee sign is split from the digits, and the sign in front stays in front", () => {
  assert.deepEqual(splitRupee("₹1,00,000"), [
    { text: "₹", rupee: true },
    { text: "1,00,000", rupee: false },
  ]);
  assert.deepEqual(splitRupee("−₹2,472").map((p) => p.text), ["−", "₹", "2,472"]);
});

test("a figure without a rupee sign comes back whole", () => {
  assert.deepEqual(splitRupee("US$250,000"), [{ text: "US$250,000", rupee: false }]);
  assert.deepEqual(splitRupee(""), []);
});

test("every rupee sign is marked and no character is lost", () => {
  const line = `${formatINR(100000)} to ${formatINR(-2472, { signed: true })}`;
  const parts = splitRupee(line);
  assert.equal(parts.map((p) => p.text).join(""), line);
  assert.equal(parts.filter((p) => p.rupee).length, 2);
});
