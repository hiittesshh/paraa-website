import { test } from "node:test";
import assert from "node:assert/strict";
import { EXAMPLE_FEES, FEES, feeReceipt, feeSplit, feesSupplied } from "./fees.ts";

const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-6, `${a} ≠ ${b}`);
const line = (r: NonNullable<ReturnType<typeof feeReceipt>>, key: string) => r.lines.find((l) => l.key === key);

test("production fees are all null, so there is no receipt", () => {
  assert.equal(feesSupplied(FEES), false);
  assert.equal(feeReceipt(1_00_000, 12, 0, FEES), null);
});

test("one missing fee is enough for no receipt", () => {
  assert.equal(feeReceipt(1_00_000, 12, 0, { ...EXAMPLE_FEES, conversionOut: null }), null);
});

test("unusable inputs give no receipt", () => {
  assert.equal(feeReceipt(0, 12, 0, EXAMPLE_FEES), null);
  assert.equal(feeReceipt(1_00_000, 0, 0, EXAMPLE_FEES), null);
  assert.equal(feeReceipt(1_00_000, 12, -1, EXAMPLE_FEES), null);
  assert.equal(feeReceipt(Number.NaN, 12, 0, EXAMPLE_FEES), null);
});

// Hand-worked, 1,00,000 for 12 months, flat: in 500; invested 99,500; management 99,500 x 1.5% = 1,492.5;
// value 98,007.5 (no gain, so no performance fee); 12 is not under 12, so no early-exit charge;
// out 98,007.5 x 0.5% = 490.0375; final 97,517.4625; total 2,482.5375.
test("flat for 12 months on the example schedule", () => {
  const r = feeReceipt(1_00_000, 12, 0, EXAMPLE_FEES)!;
  near(line(r, "conversionIn")!.amount, 500);
  near(line(r, "management")!.amount, 1492.5);
  near(line(r, "performance")!.amount, 0);
  assert.equal(line(r, "earlyExit"), undefined);
  near(line(r, "conversionOut")!.amount, 490.0375);
  near(r.total, 2482.5375);
  near(r.finalValue, 97_517.4625);
  near(r.finalValue, 1_00_000 - r.total); // flat: what you have is the amount less the charges
});

// 6 months, falls 10%: grown 89,550; management avg 94,525 x 1.5% x 0.5 = 708.9375; value 88,841.0625;
// no gain; early exit 1% = 888.410625 (6 < 12); out 0.5% of 87,952.651875 = 439.763259375.
test("a fall of 10% over 6 months adds the early-exit charge and no performance fee", () => {
  const r = feeReceipt(1_00_000, 6, -0.1, EXAMPLE_FEES)!;
  near(line(r, "management")!.amount, 708.9375);
  near(line(r, "performance")!.amount, 0);
  near(line(r, "earlyExit")!.amount, 888.410625);
  near(line(r, "conversionOut")!.amount, 439.763259375);
  near(r.total, 2537.111384375);
  near(r.finalValue, 87_512.888615625);
});

// 24 months, +10%: grown 109,450; management avg 104,475 x 1.5% x 2 = 3,134.25; value 106,315.75;
// gain 6,815.75, performance 10% = 681.575; out 0.5% of 105,634.175 = 528.170875; total 4,843.995875.
test("a gain over 24 months takes a performance fee on the gain after management", () => {
  const r = feeReceipt(1_00_000, 24, 0.1, EXAMPLE_FEES)!;
  near(line(r, "management")!.amount, 3134.25);
  near(line(r, "performance")!.amount, 681.575);
  assert.equal(line(r, "earlyExit"), undefined);
  near(r.total, 4843.995875);
  near(r.finalValue, 105_106.004125);
});

test("the lines add up to the total at full precision", () => {
  for (const months of [6, 11, 12, 37, 60]) {
    for (const ret of [-0.1, 0, 0.1]) {
      const r = feeReceipt(2_50_000, months, ret, EXAMPLE_FEES)!;
      near(r.total, r.lines.reduce((s, l) => s + l.amount, 0));
    }
  }
});

test("a longer hold never costs less in management fee", () => {
  const short = feeReceipt(1_00_000, 12, 0, EXAMPLE_FEES)!;
  const long = feeReceipt(1_00_000, 36, 0, EXAMPLE_FEES)!;
  assert.ok(line(long, "management")!.amount > line(short, "management")!.amount);
});

test("feeSplit: shares sum to 1 and amount + market - charges is the final value", () => {
  for (const months of [6, 12]) {
    for (const ret of [-0.1, 0, 0.1]) {
      const r = feeReceipt(1_00_000, months, ret, EXAMPLE_FEES)!;
      const s = feeSplit(r);
      assert.ok(Math.abs(s.pieces.reduce((sum, p) => sum + p.share, 0) - 1) < 1e-12);
      assert.ok(Math.abs(s.amount + s.market - s.total - s.finalValue) < 1e-9, `${months} ${ret}`);
      assert.deepEqual(s.pieces.map((p) => p.key), r.lines.map((l) => l.key));
      assert.equal(s.total, r.total);
      assert.equal(s.finalValue, r.finalValue);
    }
  }
  assert.ok(feeSplit(feeReceipt(1_00_000, 6, 0, EXAMPLE_FEES)!).pieces.some((p) => p.key === "earlyExit"));
  assert.ok(!feeSplit(feeReceipt(1_00_000, 12, 0, EXAMPLE_FEES)!).pieces.some((p) => p.key === "earlyExit"));
});

test("feeSplit: a zero-charge schedule gives every share 0", () => {
  const zero = { ...EXAMPLE_FEES, conversionIn: 0, entryFee: 0, managementPerYear: 0, performanceOnGain: 0, earlyExitFee: 0, conversionOut: 0 };
  const s = feeSplit(feeReceipt(1_00_000, 12, 0, zero)!);
  assert.equal(s.total, 0);
  assert.ok(s.pieces.length > 0 && s.pieces.every((p) => p.share === 0));
});
