import { seedListings } from "../data/seed.js";

const LISTINGS_KEY = "click-claim:listings:v1";
const BUYER_ID_KEY = "click-claim:buyer-id:v1";

function cloneSeedListings() {
  return JSON.parse(JSON.stringify(seedListings));
}

export function loadListings() {
  let saved;
  try {
    saved = window.localStorage.getItem(LISTINGS_KEY);
  } catch (error) {
    throw new Error(`Unable to access marketplace storage: ${error.message}`);
  }

  if (saved === null) {
    const initialListings = cloneSeedListings();
    saveListings(initialListings);
    return initialListings;
  }

  let listings;
  try {
    listings = JSON.parse(saved);
  } catch (error) {
    throw new Error(`Saved marketplace data is unreadable: ${error.message}`);
  }

  if (!Array.isArray(listings)) {
    throw new Error("Saved marketplace listings are invalid. Clear this site's browser data to restore the demo.");
  }

  return listings;
}

export function saveListings(listings) {
  if (!Array.isArray(listings)) {
    throw new TypeError("Marketplace listings must be an array.");
  }

  try {
    window.localStorage.setItem(LISTINGS_KEY, JSON.stringify(listings));
  } catch (error) {
    throw new Error(`Unable to save marketplace listings: ${error.message}`);
  }
}

export function appendListing(listings, listing) {
  if (!Array.isArray(listings)) {
    throw new TypeError("Marketplace listings must be an array.");
  }
  if (!listing || typeof listing !== "object" || Array.isArray(listing)) {
    throw new TypeError("A marketplace listing object is required.");
  }

  const updatedListings = [...listings, listing];
  saveListings(updatedListings);
  return updatedListings;
}

export function getOrCreateBuyerId() {
  try {
    const savedId = window.localStorage.getItem(BUYER_ID_KEY);
    if (savedId) {
      return savedId;
    }

    const buyerId = `buyer-${window.crypto.randomUUID()}`;
    window.localStorage.setItem(BUYER_ID_KEY, buyerId);
    return buyerId;
  } catch (error) {
    throw new Error(`Unable to identify this buyer in browser storage: ${error.message}`);
  }
}
