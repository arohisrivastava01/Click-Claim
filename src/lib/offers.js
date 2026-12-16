import { loadListings, saveListings } from "./storage.js";

const OFFERS_KEY = "click-claim:offers:v1";
const QUICK_OFFER_PERCENTAGES = [80, 85, 90];

export function validateOfferDraft(amountValue, message) {
  const amount = Number(amountValue);
  if (!Number.isSafeInteger(amount) || amount < 1) {
    return "Enter a whole-number offer greater than zero.";
  }
  if (typeof message !== "string" || message.length > 500) {
    return "Offer messages must be 500 characters or fewer.";
  }
  return "";
}

export function quickOfferAmount(askingPrice, percentage) {
  if (!Number.isSafeInteger(askingPrice) || askingPrice < 1) {
    throw new TypeError("Asking price must be a positive whole number.");
  }
  if (!QUICK_OFFER_PERCENTAGES.includes(percentage)) {
    throw new RangeError("Choose an 80%, 85%, or 90% quick offer.");
  }
  return Math.max(1, Math.round(askingPrice * percentage / 100));
}

export function loadOffers() {
  let saved;
  try {
    saved = window.localStorage.getItem(OFFERS_KEY);
  } catch (error) {
    throw new Error(`Unable to access offer storage: ${error.message}`);
  }

  if (saved === null) {
    return [];
  }

  let offers;
  try {
    offers = JSON.parse(saved);
  } catch (error) {
    throw new Error(`Saved offers are unreadable: ${error.message}`);
  }
  if (!Array.isArray(offers)) {
    throw new Error("Saved offers are invalid. Clear this site's browser data to restore them.");
  }
  return offers;
}

export function saveOffers(offers) {
  if (!Array.isArray(offers)) {
    throw new TypeError("Offers must be an array.");
  }

  try {
    window.localStorage.setItem(OFFERS_KEY, JSON.stringify(offers));
  } catch (error) {
    throw new Error(`Unable to save offers: ${error.message}`);
  }
}

export function createOffer({ listingId, buyerId, amount, message }) {
  if (typeof listingId !== "string" || !listingId || typeof buyerId !== "string" || !buyerId) {
    throw new TypeError("A listing and buyer are required to create an offer.");
  }
  const validationError = validateOfferDraft(amount, message);
  if (validationError) {
    throw new TypeError(validationError);
  }

  const offer = {
    id: `offer-${window.crypto.randomUUID()}`,
    listingId,
    buyerId,
    amount,
    message: message.trim(),
    status: "Pending",
    createdAt: new Date().toISOString()
  };
  saveOffers([...loadOffers(), offer]);
  return offer;
}

export function acceptOffer(offerId) {
  const offers = loadOffers();
  const offer = offers.find((item) => item.id === offerId);
  if (!offer || offer.status !== "Pending") {
    throw new Error("This offer is no longer pending.");
  }

  const listings = loadListings();
  const listing = listings.find((item) => item.id === offer.listingId);
  if (!listing) {
    throw new Error("The listing for this offer could not be found.");
  }

  const updatedOffer = { ...offer, status: "Accepted", decidedAt: new Date().toISOString() };
  const updatedListing = { ...listing, status: "Reserved", agreedPrice: offer.amount };
  const updatedOffers = offers.map((item) => item.id === offerId ? updatedOffer : item);
  const updatedListings = listings.map((item) => item.id === listing.id ? updatedListing : item);

  saveListings(updatedListings);
  try {
    saveOffers(updatedOffers);
  } catch (error) {
    try {
      saveListings(listings);
    } catch (restoreError) {
      throw new Error(`Offer acceptance failed (${error.message}) and the listing could not be restored (${restoreError.message}).`);
    }
    throw error;
  }

  return { offer: updatedOffer, listing: updatedListing, listings: updatedListings, offers: updatedOffers };
}

export function rejectOffer(offerId) {
  const offers = loadOffers();
  const offer = offers.find((item) => item.id === offerId);
  if (!offer || offer.status !== "Pending") {
    throw new Error("This offer is no longer pending.");
  }

  const rejectedOffer = { ...offer, status: "Rejected", decidedAt: new Date().toISOString() };
  const updatedOffers = offers.map((item) => item.id === offerId ? rejectedOffer : item);
  saveOffers(updatedOffers);
  return rejectedOffer;
}
