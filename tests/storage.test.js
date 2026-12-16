import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import {
  appendListing,
  getOrCreateBuyerId,
  getOrCreateConversation,
  loadConversations,
  loadListings,
  saveListings
} from "../src/lib/storage.js";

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

test("appends and persists a new listing without replacing existing data", () => {
  const existing = loadListings();
  const newListing = { id: "created-item", title: "Created listing" };
  const updated = appendListing(existing, newListing);

  assert.equal(updated.length, existing.length + 1);
  assert.deepEqual(JSON.parse(storage.getItem("click-claim:listings:v1")), updated);
  assert.equal(loadListings().at(-1).id, "created-item");
});

test("rejects invalid listing append arguments", () => {
  assert.throws(() => appendListing({}, {}), /listings must be an array/);
  assert.throws(() => appendListing([], null), /listing object is required/);
});

test("creates a stable local buyer id", () => {
  globalThis.window.crypto = { randomUUID: () => "stable-id" };

  const firstId = getOrCreateBuyerId();
  const secondId = getOrCreateBuyerId();

  assert.equal(firstId, "buyer-stable-id");
  assert.equal(secondId, firstId);
});

test("creates and reuses a listing-and-buyer conversation", () => {
  globalThis.window.crypto = { randomUUID: () => "thread-id" };

  const first = getOrCreateConversation("item-1", "buyer-1", "Seller");
  const reused = getOrCreateConversation("item-1", "buyer-1", "Seller");
  const conversations = loadConversations();

  assert.equal(first.id, "conversation-thread-id");
  assert.equal(reused.id, first.id);
  assert.equal(conversations.length, 1);
  assert.deepEqual(conversations[0].messages, []);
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
