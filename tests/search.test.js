import assert from "node:assert/strict";
import test from "node:test";
import { matchesListingQuery } from "../src/lib/search.js";

const listing = {
  title: "Queen-size wooden bed",
  description: "Solid frame with a lightly worn headboard.",
  category: "Furniture / Beds & Sofas",
  condition: "Good",
  location: "Banjara Hills, Hyderabad",
  seller: { name: "Meera Joshi" }
};

test("matches multiple search terms across listing fields", () => {
  assert.equal(matchesListingQuery(listing, "wooden Hyderabad"), true);
  assert.equal(matchesListingQuery(listing, "wooden camera"), false);
});

test("searches seller and condition details without case sensitivity", () => {
  assert.equal(matchesListingQuery(listing, "MEERA good"), true);
});

test("matches accents in either query or listing text", () => {
  assert.equal(matchesListingQuery({ ...listing, title: "Café table" }, "cafe"), true);
});

test("an empty query does not filter listings", () => {
  assert.equal(matchesListingQuery(listing, "   "), true);
});
