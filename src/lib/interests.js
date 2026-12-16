export function getListingInterestCount(listing) {
  const savedCount = Number(listing.interests);
  const safeSavedCount = Number.isSafeInteger(savedCount) && savedCount >= 0 ? savedCount : 0;
  const buyerIds = Array.isArray(listing.interestedBuyerIds) ? listing.interestedBuyerIds : [];
  const uniqueBuyerCount = new Set(buyerIds.filter((buyerId) => typeof buyerId === "string" && buyerId.length > 0)).size;
  return Math.max(safeSavedCount, uniqueBuyerCount);
}
