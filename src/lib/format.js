const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0
});

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric"
});

export function formatCurrency(amount) {
  if (!Number.isFinite(amount)) {
    throw new TypeError("Currency amount must be a finite number.");
  }

  return currencyFormatter.format(amount);
}

export function formatDate(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new RangeError("Date value must be a valid date.");
  }

  return dateFormatter.format(date);
}
