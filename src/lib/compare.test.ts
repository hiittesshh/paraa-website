import { test } from "node:test";
import assert from "node:assert/strict";
import { OPTION_ORDER, QUESTIONS, compareOptions } from "./compare.ts";

const NO_FACTS = { maturity: null, earlyExit: null };
const BANNED = /\b(guaranteed|assured|safe|risk-free|no loss|best|forex|leverage|tax-free|insured|bank-grade|crypto)\b/i;

test("five questions, in a fixed order", () => {
  assert.deepEqual(
    QUESTIONS.map((q) => q.id),
    ["cost", "moves", "tieup", "getout", "tax"],
  );
});

test("the options keep their fixed order in both modes, and Paraa is one column among them", () => {
  for (const example of [false, true]) {
    const options = compareOptions({ example, facts: NO_FACTS });
    assert.deepEqual(options.map((o) => o.id), OPTION_ORDER.map((o) => o.id));
    assert.equal(options.filter((o) => o.isParaa).length, 1);
  }
});

test("production: the other categories show nothing, never a guess", () => {
  for (const o of compareOptions({ example: false, facts: NO_FACTS }).filter((o) => !o.isParaa)) {
    for (const q of QUESTIONS) {
      assert.equal(o.cells[q.id].text, null, `${o.id}/${q.id}`);
      assert.equal(o.cells[q.id].source, null);
    }
  }
});

test("Paraa's terms read 'We haven’t published this yet.' until the facts exist, then show them", () => {
  const empty = compareOptions({ example: false, facts: NO_FACTS }).find((o) => o.isParaa)!;
  assert.equal(empty.cells.tieup.text, "We haven’t published this yet.");
  assert.equal(empty.cells.getout.text, "We haven’t published this yet.");
  const set = compareOptions({ example: false, facts: { maturity: "12 months.", earlyExit: " Charge applies. " } }).find(
    (o) => o.isParaa,
  )!;
  assert.equal(set.cells.tieup.text, "12 months.");
  assert.equal(set.cells.getout.text, "Charge applies.");
});

test("every example answer has a date and a source", () => {
  for (const o of compareOptions({ example: true, facts: NO_FACTS })) {
    for (const q of QUESTIONS) {
      const c = o.cells[q.id];
      if (c.text !== null) {
        assert.ok(c.asOf, `${o.id}/${q.id} date`);
        assert.ok(c.source, `${o.id}/${q.id} source`);
      }
    }
  }
});

test("no banned words in any answer", () => {
  for (const o of [...compareOptions({ example: true, facts: NO_FACTS }), ...compareOptions({ example: false, facts: NO_FACTS })]) {
    for (const q of QUESTIONS) assert.doesNotMatch(o.cells[q.id].text ?? "", BANNED);
  }
});
