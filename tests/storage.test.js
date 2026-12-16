import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { loadListings, saveListings } from "../src/lib/storage.js";

let storage;

function createStorage(initialValues = {}) {
  const values = new Map(Object.entries(initialValues));
  return {
    getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      values.set(key, value);
    }
  };
}

beforeEach(() => {
  storage = createStorage();
  globalThis.window = { localStorage: storage };
});

afterEach(() => {
  delete globalThis.window;
});

test("initializes and persists demo listings when storage is empty", () => {
  const listings = loadListings();
  const saved = JSON.parse(storage.getItem("click-claim:listings:v1"));

  assert.equal(listings.length, 6);
  assert.equal(listings[0].price, 1500);
  assert.deepEqual(saved, listings);
});

test("loads existing listings without overwriting them", () => {
  const existing = [{ id: "custom-item", title: "Custom listing" }];
  storage.setItem("click-claim:listings:v1", JSON.stringify(existing));

  assert.deepEqual(loadListings(), existing);
});

test("reports malformed saved JSON instead of silently resetting it", () => {
  storage.setItem("click-claim:listings:v1", "{invalid");

  assert.throws(loadListings, /Saved marketplace data is unreadable/);
});

test("rejects saved values that are not listing arrays", () => {
  storage.setItem("click-claim:listings:v1", JSON.stringify({ items: [] }));

  assert.throws(loadListings, /Saved marketplace listings are invalid/);
});

test("reports storage access errors", () => {
  globalThis.window.localStorage = {
    getItem() {
      throw new Error("blocked");
    }
  };

  assert.throws(loadListings, /Unable to access marketplace storage: blocked/);
});

test("validates saved values and reports write failures", () => {
  assert.throws(() => saveListings({}), /listings must be an array/);
  globalThis.window.localStorage = {
    getItem() {
      return null;
    },
    setItem() {
      throw new Error("quota exceeded");
    }
  };

  assert.throws(() => saveListings([]), /Unable to save marketplace listings: quota exceeded/);
});
