import assert from "node:assert/strict";
import test from "node:test";
import { sortListings } from "../src/lib/listing-sort.js";

const listings = [
  { id: "mid", price: 1500, createdAt: "2026-12-15T00:00:00Z" },
  { id: "cheap", price: 500, createdAt: "2026-12-14T00:00:00Z" },
  { id: "new", price: 1500, createdAt: "2026-12-16T00:00:00Z" }
];

test("sorts listings by newest without mutating the input", () => {
  assert.deepEqual(sortListings(listings).map(({ id }) => id), ["new", "mid", "cheap"]);
  assert.equal(listings[0].id, "mid");
});

test("sorts prices in either direction and breaks ties by newest", () => {
  assert.deepEqual(sortListings(listings, "price-asc").map(({ id }) => id), ["cheap", "new", "mid"]);
  assert.deepEqual(sortListings(listings, "price-desc").map(({ id }) => id), ["new", "mid", "cheap"]);
});

test("rejects unknown sort options", () => {
  assert.throws(() => sortListings(listings, "random"), /Unsupported listing sort/);
});
