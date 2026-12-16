import { seedListings } from "../data/seed.js";

const LISTINGS_KEY = "click-claim:listings:v1";
const BUYER_ID_KEY = "click-claim:buyer-id:v1";
const CONVERSATIONS_KEY = "click-claim:conversations:v1";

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

export function loadConversations() {
  let saved;
  try {
    saved = window.localStorage.getItem(CONVERSATIONS_KEY);
  } catch (error) {
    throw new Error(`Unable to access conversation storage: ${error.message}`);
  }

  if (saved === null) {
    return [];
  }

  let conversations;
  try {
    conversations = JSON.parse(saved);
  } catch (error) {
    throw new Error(`Saved conversations are unreadable: ${error.message}`);
  }
  if (!Array.isArray(conversations)) {
    throw new Error("Saved conversations are invalid. Clear this site's browser data to restore them.");
  }
  return conversations;
}

export function saveConversations(conversations) {
  if (!Array.isArray(conversations)) {
    throw new TypeError("Conversations must be an array.");
  }

  try {
    window.localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(conversations));
  } catch (error) {
    throw new Error(`Unable to save conversations: ${error.message}`);
  }
}

export function getOrCreateConversation(listingId, buyerId, sellerName) {
  if (typeof listingId !== "string" || !listingId || typeof buyerId !== "string" || !buyerId) {
    throw new TypeError("A listing and buyer are required to start a conversation.");
  }

  const conversations = loadConversations();
  const existing = conversations.find((conversation) => (
    conversation.listingId === listingId && conversation.buyerId === buyerId
  ));
  if (existing) {
    return existing;
  }

  const conversation = {
    id: `conversation-${window.crypto.randomUUID()}`,
    listingId,
    buyerId,
    sellerName: String(sellerName || ""),
    messages: [],
    createdAt: new Date().toISOString()
  };
  saveConversations([...conversations, conversation]);
  return conversation;
}
