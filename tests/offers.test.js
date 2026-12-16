import assert from "node:assert/strict";
import test from "node:test";
import { createOffer, quickOfferAmount, validateOfferDraft } from "../src/lib/offers.js";

test("validates positive whole-number offers and optional messages", () => {
  assert.equal(validateOfferDraft("1200", ""), "");
  assert.match(validateOfferDraft("0", ""), /greater than zero/);
  assert.match(validateOfferDraft("1200.5", ""), /whole-number/);
  assert.match(validateOfferDraft("1200", "x".repeat(501)), /500 characters/);
});

test("calculates the supported quick-offer percentages", () => {
  assert.equal(quickOfferAmount(1500, 80), 1200);
  assert.equal(quickOfferAmount(1500, 85), 1275);
  assert.equal(quickOfferAmount(1500, 90), 1350);
  assert.throws(() => quickOfferAmount(1500, 70), /80%, 85%, or 90%/);
});

test("persists an offer with buyer, listing, amount, message, and pending status", () => {
  const values = new Map();
  globalThis.window = {
    localStorage: {
      getItem: (key) => values.get(key) || null,
      setItem: (key, value) => values.set(key, value)
    },
    crypto: { randomUUID: () => "offer-id" }
  };

  try {
    const offer = createOffer({
      listingId: "item-1",
      buyerId: "buyer-1",
      amount: 1200,
      message: "  Can I pick it up today?  "
    });

    assert.equal(offer.id, "offer-offer-id");
    assert.equal(offer.message, "Can I pick it up today?");
    assert.equal(offer.status, "Pending");
    assert.equal(JSON.parse(values.get("click-claim:offers:v1")).length, 1);
  } finally {
    delete globalThis.window;
  }
});
