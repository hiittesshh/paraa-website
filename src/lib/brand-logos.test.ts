import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_LOGO, LOGOS, isLogoId } from "./brand-logos.ts";

test("the default logo is one of the options", () => {
  assert.ok(isLogoId(DEFAULT_LOGO));
});

test("visitors see the Paraa Capital wordmark alone, with no mark beside it", () => {
  assert.equal(DEFAULT_LOGO, "none");
});

test("ids are unique and recognised; anything else is rejected", () => {
  const ids = LOGOS.map((l) => l.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.ok(isLogoId(id));
  for (const bad of ["", "Pillars", "logo", null, undefined, 3]) assert.equal(isLogoId(bad), false);
});
