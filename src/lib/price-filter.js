export function validatePriceRange(minValue, maxValue) {
  const min = minValue === "" ? null : Number(minValue);
  const max = maxValue === "" ? null : Number(maxValue);

  if ((min !== null && (!Number.isSafeInteger(min) || min < 0))
    || (max !== null && (!Number.isSafeInteger(max) || max < 0))) {
    return "Enter whole-number prices of zero or more.";
  }
  if (min !== null && max !== null && min > max) {
    return "Minimum price cannot be greater than maximum price.";
  }
  return "";
}

export function matchesPriceRange(price, minValue, maxValue) {
  const amount = Number(price);
  if (!Number.isFinite(amount) || validatePriceRange(minValue, maxValue)) {
    return false;
  }

  const min = minValue === "" ? null : Number(minValue);
  const max = maxValue === "" ? null : Number(maxValue);
  return (min === null || amount >= min) && (max === null || amount <= max);
}
