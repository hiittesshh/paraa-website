import { test } from "node:test";
import assert from "node:assert/strict";
import { tabIndexForKey } from "./tab-keys.ts";

test("the arrows move one tab and wrap at the ends", () => {
  assert.equal(tabIndexForKey("ArrowRight", 0, 2), 1);
  assert.equal(tabIndexForKey("ArrowRight", 1, 2), 0);
  assert.equal(tabIndexForKey("ArrowLeft", 1, 2), 0);
  assert.equal(tabIndexForKey("ArrowLeft", 0, 2), 1);
  assert.equal(tabIndexForKey("ArrowRight", 1, 3), 2);
  assert.equal(tabIndexForKey("ArrowLeft", 2, 3), 1);
});

test("Home and End go to the first and last tab", () => {
  assert.equal(tabIndexForKey("Home", 1, 2), 0);
  assert.equal(tabIndexForKey("End", 0, 2), 1);
  assert.equal(tabIndexForKey("Home", 0, 3), 0);
  assert.equal(tabIndexForKey("End", 2, 3), 2);
});

test("other keys are left to the browser", () => {
  for (const key of ["ArrowDown", "ArrowUp", "Tab", "Enter", " ", "PageDown", "a"]) {
    assert.equal(tabIndexForKey(key, 0, 2), null);
  }
});

test("a single tab stays put, and a bad index or empty list does nothing", () => {
  assert.equal(tabIndexForKey("ArrowRight", 0, 1), 0);
  assert.equal(tabIndexForKey("ArrowLeft", 0, 1), 0);
  assert.equal(tabIndexForKey("ArrowRight", -1, 2), null);
  assert.equal(tabIndexForKey("ArrowRight", 2, 2), null);
  assert.equal(tabIndexForKey("End", 0, 0), null);
});
