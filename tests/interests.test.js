import assert from "node:assert/strict";
import test from "node:test";
import { getListingInterestCount } from "../src/lib/interests.js";

test("keeps historical interest totals while counting unique local buyers", () => {
  assert.equal(getListingInterestCount({ interests: 5, interestedBuyerIds: ["a", "a", "b"] }), 5);
  assert.equal(getListingInterestCount({ interests: 1, interestedBuyerIds: ["a", "a", "b"] }), 2);
});

test("handles malformed or missing interest data safely", () => {
  assert.equal(getListingInterestCount({ interests: -3, interestedBuyerIds: [null, "buyer"] }), 1);
  assert.equal(getListingInterestCount({}), 0);
});
