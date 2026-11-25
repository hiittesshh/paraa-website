// Run with: npm test  (Node's built-in test runner with native TypeScript stripping)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BRAND_COLORS } from "./brand-colors.ts";

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

test("the literal colours match the tokens in globals.css", () => {
  for (const [name, value] of Object.entries(BRAND_COLORS)) {
    assert.equal(new RegExp(`--p-${name}: (#[0-9A-F]{6});`).exec(css)?.[1], value, name);
  }
});
