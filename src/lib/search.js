function normalizeSearchText(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function matchesListingQuery(listing, query) {
  const terms = normalizeSearchText(query).trim().split(/\s+/).filter(Boolean);
  if (terms.length === 0) {
    return true;
  }

  const searchableText = [
    listing.title,
    listing.description,
    listing.location,
    listing.category,
    listing.condition,
    listing.seller && listing.seller.name
  ].map(normalizeSearchText).join(" ");

  return terms.every((term) => searchableText.includes(term));
}
