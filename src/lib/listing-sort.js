function createdAt(listing) {
  const timestamp = Date.parse(listing.createdAt);
  return Number.isFinite(timestamp) ? timestamp : 0;
}

function price(listing) {
  const amount = Number(listing.price);
  return Number.isFinite(amount) ? amount : 0;
}

export function sortListings(listings, sortBy = "newest") {
  if (!Array.isArray(listings)) {
    throw new TypeError("Listings must be an array.");
  }

  const comparators = {
    newest: (left, right) => createdAt(right) - createdAt(left),
    "price-asc": (left, right) => price(left) - price(right) || createdAt(right) - createdAt(left),
    "price-desc": (left, right) => price(right) - price(left) || createdAt(right) - createdAt(left)
  };
  const compare = comparators[sortBy];
  if (!compare) {
    throw new RangeError(`Unsupported listing sort: ${sortBy}`);
  }

  return [...listings].sort(compare);
}
