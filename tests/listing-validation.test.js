import assert from "node:assert/strict";
import test from "node:test";
import { validateListingDraft } from "../src/lib/validation.js";

const validDraft = {
  title: "Wooden bed",
  category: "Furniture / Beds & Sofas",
  condition: "Good",
  price: "1500",
  location: "Banjara Hills",
  description: "Solid wooden bed frame.",
  sellerName: "Ananya"
};

test("accepts a complete listing draft without photos", () => {
  assert.deepEqual(validateListingDraft(validDraft), []);
});

test("rejects blank and whitespace-only required text", () => {
  const errors = validateListingDraft({
    ...validDraft,
    title: "   ",
    location: "",
    sellerName: " "
  });

  assert.match(errors.join(" "), /item title/);
  assert.match(errors.join(" "), /pickup area/);
  assert.match(errors.join(" "), /your name/);
});

test("rejects unsupported category, condition, and non-whole prices", () => {
  const errors = validateListingDraft({
    ...validDraft,
    category: "Furniture",
    condition: "Worn Out",
    price: "1500.5"
  });

  assert.match(errors.join(" "), /supported category/);
  assert.match(errors.join(" "), /supported item condition/);
  assert.match(errors.join(" "), /whole-number price/);
});

test("rejects photos outside the supported image formats", () => {
  const errors = validateListingDraft(validDraft, [{ type: "application/pdf" }]);

  assert.match(errors.join(" "), /PNG, JPEG, or WebP/);
});

test("rejects missing listing data", () => {
  assert.match(validateListingDraft(null).join(" "), /Enter the listing details/);
});
