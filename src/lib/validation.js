const listingCategories = [
  "Furniture / Beds & Sofas",
  "Electronics",
  "Home & Appliances",
  "Books",
  "Vehicles",
  "Other"
];

const listingConditions = ["New", "Like New", "Good", "Fair"];
const allowedPhotoTypes = ["image/png", "image/jpeg", "image/webp"];

export function validateListingDraft(draft, photos = []) {
  if (!draft || typeof draft !== "object") {
    return ["Enter the listing details before saving."];
  }

  const errors = [];
  if (typeof draft.title !== "string" || !draft.title.trim()) {
    errors.push("Enter an item title.");
  }
  if (!listingCategories.includes(draft.category)) {
    errors.push("Choose a supported category.");
  }
  if (!listingConditions.includes(draft.condition)) {
    errors.push("Choose a supported item condition.");
  }

  const price = Number(draft.price);
  if (!Number.isSafeInteger(price) || price < 1) {
    errors.push("Enter a whole-number price greater than zero.");
  }
  if (typeof draft.location !== "string" || !draft.location.trim()) {
    errors.push("Enter a pickup area.");
  }
  if (typeof draft.description !== "string" || !draft.description.trim()) {
    errors.push("Add a short item description.");
  }
  if (typeof draft.sellerName !== "string" || !draft.sellerName.trim()) {
    errors.push("Enter your name.");
  }
  if (!Array.isArray(photos) || photos.some((photo) => !photo || !allowedPhotoTypes.includes(photo.type))) {
    errors.push("Photos must be PNG, JPEG, or WebP images.");
  }

  return errors;
}
