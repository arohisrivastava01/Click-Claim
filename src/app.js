import { loadListings } from "./lib/storage.js";
import { formatCurrency, formatDate } from "./lib/format.js";

const logoImages = document.querySelectorAll('img[src="assets/click-and-claim-logo.png"]');
const listingGrid = document.querySelector("[data-listing-grid]");
const listingCount = document.querySelector("[data-listing-count]");
const searchForm = document.querySelector("[data-search-form]");
let listings;
let storageError;

try {
  listings = loadListings();
} catch (error) {
  storageError = error;
  console.error(error);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function showBrandFallback(image) {
  if (image.dataset.logoFallback) {
    return;
  }

  image.dataset.logoFallback = "shown";
  image.hidden = true;
  const fallback = document.createElement("span");
  fallback.className = "brand-mark-fallback";
  fallback.setAttribute("aria-hidden", "true");
  fallback.textContent = "C&C";
  image.insertAdjacentElement("afterend", fallback);
}

logoImages.forEach((image) => {
  image.addEventListener("error", () => showBrandFallback(image), { once: true });
  if (image.complete && image.naturalWidth === 0) {
    showBrandFallback(image);
  }
});

function listingCard(listing) {
  const title = escapeHtml(listing.title);
  const category = escapeHtml(listing.category);
  const condition = escapeHtml(listing.condition);
  const seller = escapeHtml(listing.seller.name);
  const location = escapeHtml(listing.location);
  const visual = escapeHtml(listing.visual);
  const statusClass = listing.status.toLowerCase();

  return `
    <article class="listing-card">
      <div class="listing-card__image listing-card__image--${escapeHtml(listing.color)}" role="img" aria-label="${title} listing image">
        <span aria-hidden="true">${visual}</span>
        <span class="status-badge status-badge--${escapeHtml(statusClass)}">${escapeHtml(listing.status)}</span>
        <button class="save-button" type="button" aria-label="Save ${title}" title="Save listing">♡</button>
      </div>
      <div class="listing-card__body">
        <div class="listing-card__meta"><span>${category}</span><span>${condition}</span></div>
        <h3>${title}</h3>
        <p class="listing-card__seller">${seller} <span>·</span> ${location}</p>
        <p class="listing-card__date">Listed ${formatDate(listing.createdAt)}</p>
        <div class="listing-card__footer">
          <strong>${formatCurrency(listing.price)}</strong>
          <span>${Number(listing.interests) || 0} interested</span>
        </div>
      </div>
    </article>
  `;
}

function renderListings() {
  if (storageError) {
    listingCount.textContent = "Marketplace unavailable";
    listingGrid.innerHTML = `<p class="empty-state" role="alert">${escapeHtml(storageError.message)}</p>`;
    return;
  }

  const formData = new FormData(searchForm);
  const query = String(formData.get("query") || "").trim().toLowerCase();
  const category = String(formData.get("category") || "");
  const condition = String(formData.get("condition") || "");
  const filtered = listings.filter((listing) => {
    const searchable = `${listing.title} ${listing.description} ${listing.location} ${listing.category}`.toLowerCase();
    return (!query || searchable.includes(query))
      && (!category || listing.category === category)
      && (!condition || listing.condition === condition);
  });

  listingCount.textContent = `${filtered.length} ${filtered.length === 1 ? "item" : "items"} nearby`;
  listingGrid.innerHTML = filtered.length
    ? filtered.map(listingCard).join("")
    : '<p class="empty-state">No listings match those filters. Try another search.</p>';
}

searchForm.addEventListener("input", renderListings);
searchForm.addEventListener("change", renderListings);
searchForm.addEventListener("reset", () => requestAnimationFrame(renderListings));
renderListings();
