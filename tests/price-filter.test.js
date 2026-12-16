import assert from "node:assert/strict";
import test from "node:test";
import { matchesPriceRange, validatePriceRange } from "../src/lib/price-filter.js";

test("price bounds are inclusive and optional", () => {
  assert.equal(matchesPriceRange(1500, "", ""), true);
  assert.equal(matchesPriceRange(1500, "1500", "1500"), true);
  assert.equal(matchesPriceRange(1499, "1500", ""), false);
  assert.equal(matchesPriceRange(1501, "", "1500"), false);
});

test("rejects fractional, negative, and reversed price ranges", () => {
  assert.match(validatePriceRange("-1", ""), /zero or more/);
  assert.match(validatePriceRange("1.5", ""), /whole-number/);
  assert.match(validatePriceRange("2000", "1500"), /cannot be greater/);
  assert.equal(matchesPriceRange(1500, "2000", "1500"), false);
});
