import {
  appendListing,
  getOrCreateBuyerId,
  getOrCreateConversation,
  loadListings,
  saveListings
} from "./lib/storage.js";
import { formatCurrency, formatDate } from "./lib/format.js";
import { validateListingDraft } from "./lib/validation.js";
import { matchesListingQuery } from "./lib/search.js";
import { matchesPriceRange, validatePriceRange } from "./lib/price-filter.js";
import { sortListings } from "./lib/listing-sort.js";
import { getListingInterestCount } from "./lib/interests.js";
import {
  acceptOffer,
  createOffer,
  loadOffers,
  quickOfferAmount,
  rejectOffer,
  validateOfferDraft
} from "./lib/offers.js";

const logoImages = document.querySelectorAll('img[src="assets/cc-logo.png"]');
const listingGrid = document.querySelector("[data-listing-grid]");
const listingCount = document.querySelector("[data-listing-count]");
const filterError = document.querySelector("[data-filter-error]");
const searchForm = document.querySelector("[data-search-form]");
const categoryQuickFilters = document.querySelector("[data-category-quick-filters]");
const conditionQuickFilters = document.querySelector("[data-condition-quick-filters]");
const listingDialog = document.querySelector("[data-listing-dialog]");
const listingForm = document.querySelector("[data-listing-form]");
const listingFormMessage = document.querySelector("[data-listing-form-message]");
const photoInput = document.querySelector("#listing-photos");
const photoField = document.querySelector("[data-photo-field]");
const photoPreview = document.querySelector("[data-photo-preview]");
const listingSubmit = document.querySelector("[data-listing-submit]");
const listingFormTitle = document.querySelector("#listing-form-title");
const detailDialog = document.querySelector("[data-detail-dialog]");
const detailContent = document.querySelector("[data-detail-content]");
const conversationDialog = document.querySelector("[data-conversation-dialog]");
const conversationContent = document.querySelector("[data-conversation-content]");
const offersTracker = document.querySelector("[data-offers-tracker]");
const offerCount = document.querySelector("[data-offer-count]");
const offerActionFeedback = document.querySelector("[data-offer-action-feedback]");
let listings;
let storageError;
let editingListingId = null;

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

  const offerToggle = event.target.closest("[data-toggle-offer]");
  if (offerToggle) {
    const form = detailContent.querySelector("[data-offer-form]");
    form.hidden = false;
    offerToggle.hidden = true;
    form.querySelector('[name="amount"]').focus();
    return;
  }

  if (event.target.closest("[data-cancel-offer]")) {
    detailContent.querySelector("[data-offer-form]").hidden = true;
    detailContent.querySelector("[data-toggle-offer]").hidden = false;
    return;
  }

  const conversationButton = event.target.closest("[data-open-conversation]");
  if (conversationButton) {
    openConversationForListing(conversationButton.dataset.openConversation);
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

function registerLogoFallback(image) {
  image.addEventListener("error", () => showBrandFallback(image), { once: true });
  if (image.complete && image.naturalWidth === 0) {
    showBrandFallback(image);
  }
}

function openConversationForListing(listingId) {
  const listing = listings.find((item) => item.id === listingId);
  if (!listing) {
    return;
  }

  try {
    const buyerId = getOrCreateBuyerId();
    const conversation = getOrCreateConversation(listing.id, buyerId, listing.seller.name);
    const title = escapeHtml(listing.title);
    const sellerName = escapeHtml(listing.seller.name);
    const messages = conversation.messages.length > 0
      ? conversation.messages.map((message) => `
          <article class="conversation-message${message.senderId === buyerId ? " conversation-message--buyer" : ""}">
            <p>${escapeHtml(message.text)}</p>
            <small>${escapeHtml(message.senderId === buyerId ? "You" : sellerName)} · ${formatDate(message.createdAt)}</small>
          </article>
        `).join("")
      : `<p class="conversation-empty">This conversation is ready. Ask ${sellerName} about “${title}” and arrange a pickup.</p>`;

    conversationContent.innerHTML = `
      <p class="eyebrow">Buyer and seller thread</p>
      <h2 id="conversation-title">About ${title}</h2>
      <p class="conversation-subtitle">With ${sellerName}</p>
      <div class="conversation-messages" data-thread-messages role="log" aria-live="polite" aria-relevant="additions">${messages}</div>
      <p class="conversation-note">Keep personal details private and agree on a safe public meetup.</p>
      <div class="conversation-brand">
        <img src="assets/cc-logo.png" alt="Click & Claim C&C logo">
        <span>Click &amp; Claim</span>
      </div>
    `;
    conversationContent.querySelectorAll('img[src="assets/cc-logo.png"]').forEach(registerLogoFallback);
    conversationDialog.showModal();
  } catch (error) {
    console.error(error);
    const feedback = detailContent.querySelector("[data-interest-feedback]");
    if (feedback) {
      feedback.textContent = error.message;
    }
  }
}

logoImages.forEach(registerLogoFallback);

function listingCard(listing) {
  const title = escapeHtml(listing.title);
  const category = escapeHtml(listing.category);
  const condition = escapeHtml(listing.condition);
  const negotiableBadge = listing.negotiable
    ? '<span class="negotiable-badge">Negotiable</span>'
    : "";
  const seller = escapeHtml(listing.seller.name);
  const location = escapeHtml(listing.location);
  const interestCount = getListingInterestCount(listing);
  const visual = escapeHtml(listing.visual);
  const statusClass = listing.status.toLowerCase();
  const coverPhotoIndex = Number.isInteger(listing.coverPhotoIndex) ? listing.coverPhotoIndex : 0;
  const photos = Array.isArray(listing.photos) ? listing.photos : [];
  const coverPhoto = Array.isArray(listing.photos)
    && typeof (photos[coverPhotoIndex] || photos[0]) === "string"
    && (photos[coverPhotoIndex] || photos[0]).startsWith("data:image/")
    ? escapeHtml(photos[coverPhotoIndex] || photos[0])
    : null;
  const imageContent = coverPhoto
    ? `<img class="listing-card__cover" src="${coverPhoto}" alt="" loading="lazy" decoding="async">`
    : `<span aria-hidden="true">${visual}</span>`;
  const managementActions = listing.id.startsWith("listing-")
    ? `<div class="listing-card__management">
        <label class="listing-status-control">
          <span class="visually-hidden">Status for ${title}</span>
          <select data-listing-status="${escapeHtml(listing.id)}" aria-label="Status for ${title}">
            ${["Available", "Bargaining", "Reserved", "Sold"].map((status) => `<option value="${status}"${listing.status === status ? " selected" : ""}>${status}</option>`).join("")}
          </select>
        </label>
        <button class="listing-manage-button" type="button" data-edit-listing="${escapeHtml(listing.id)}">Edit listing</button>
        <button class="listing-delete-button" type="button" data-delete-listing="${escapeHtml(listing.id)}" aria-label="Delete ${title}">Delete</button>
      </div>`
    : "";

  return `
    <article class="listing-card">
      <div class="listing-card__image listing-card__image--${escapeHtml(listing.color)}" role="img" aria-label="${title} listing image">
        ${imageContent}
        <span class="status-badge status-badge--${escapeHtml(statusClass)}">${escapeHtml(listing.status)}</span>
        <button class="save-button" type="button" aria-label="Save ${title}" title="Save listing">♡</button>
      </div>
      <div class="listing-card__body">
        <div class="listing-card__meta"><span>${category}</span><span>${condition}</span>${negotiableBadge}</div>
        <h3>${title}</h3>
        <p class="listing-card__seller">${seller} <span>·</span> ${location}</p>
        <p class="listing-card__date">Listed ${formatDate(listing.createdAt)}</p>
        <div class="listing-card__footer">
          <strong>${formatCurrency(listing.price)}</strong>
          <img class="listing-card__brand-logo" src="assets/cc-logo.png" alt="Click & Claim C&C logo" loading="lazy">
          <span data-listing-interest-count="${escapeHtml(listing.id)}" aria-live="polite">${interestCount} interested</span>
        </div>
        <button class="listing-card__view" type="button" data-view-listing="${escapeHtml(listing.id)}">View item details</button>
        ${managementActions}
      </div>
    </article>
  `;
}

function renderListings() {
  if (storageError) {
    listingCount.textContent = "Marketplace unavailable";
    filterError.textContent = "";
    listingGrid.innerHTML = `
      <div class="empty-state" role="alert">
        <p>${escapeHtml(storageError.message)}</p>
        <p>Check this site's browser storage, then try loading the marketplace again.</p>
        <button class="button button--outline" type="button" data-retry-marketplace>Reload marketplace</button>
      </div>
    `;
    return;
  }

  const formData = new FormData(searchForm);
  const query = String(formData.get("query") || "").trim().toLowerCase();
  const category = String(formData.get("category") || "");
  const condition = String(formData.get("condition") || "");
  const sortBy = String(formData.get("sort") || "newest");
  const minPrice = String(formData.get("minPrice") || "");
  const maxPrice = String(formData.get("maxPrice") || "");
  const priceRangeError = validatePriceRange(minPrice, maxPrice);
  const filtered = priceRangeError ? [] : listings.filter((listing) => {
    return matchesListingQuery(listing, query)
      && (!category || listing.category === category)
      && (!condition || listing.condition === condition)
      && matchesPriceRange(listing.price, minPrice, maxPrice);
  });

  detailContent.addEventListener("submit", (event) => {
    if (!(event.target instanceof HTMLFormElement) || !event.target.matches("[data-offer-form]")) {
      return;
    }
    event.preventDefault();

    const form = event.target;
    const amount = Number(form.elements.namedItem("amount").value);
    const message = String(form.elements.namedItem("message").value || "").trim();
    const error = validateOfferDraft(amount, message);
    const feedback = detailContent.querySelector("[data-offer-feedback]");
    if (error) {
      feedback.textContent = error;
      return;
    }

    try {
      const buyerId = getOrCreateBuyerId();
      const offer = createOffer({
        listingId: form.dataset.offerForm,
        buyerId,
        amount,
        message
      });
      feedback.textContent = `Your ${formatCurrency(offer.amount)} offer was sent.`;
      renderOfferTracker();
      form.reset();
      form.hidden = true;
      detailContent.querySelector("[data-toggle-offer]").hidden = false;
    } catch (caughtError) {
      console.error(caughtError);
      feedback.textContent = caughtError.message;
    }
  });

  filterError.textContent = priceRangeError;
  if (priceRangeError) {
    listingCount.textContent = "Check price range";
    listingGrid.innerHTML = `
      <div class="empty-state" role="alert">
        <p>${escapeHtml(priceRangeError)}</p>
        <button class="button button--outline" type="button" data-clear-price-range>Clear price range</button>
      </div>
    `;
    return;
  }

  listingCount.textContent = `${filtered.length} ${filtered.length === 1 ? "item" : "items"} nearby`;
  const sortedListings = sortListings(filtered, sortBy);
  if (sortedListings.length) {
    listingGrid.innerHTML = sortedListings.map(listingCard).join("");
  } else if (listings.length === 0) {
    listingGrid.innerHTML = `
      <div class="empty-state" role="status">
        <p>No listings yet. Add the first item to the marketplace.</p>
        <button class="button button--gold" type="button" data-action="start-listing">Create a listing</button>
      </div>
    `;
  } else {
    listingGrid.innerHTML = `
      <div class="empty-state" role="status">
        <p>No listings match those filters. Try another search or clear the filters.</p>
        <button class="button button--outline" type="button" data-clear-filters>Clear filters</button>
      </div>
    `;
  }
  listingGrid.querySelectorAll('img[src="assets/cc-logo.png"]').forEach(registerLogoFallback);
  updateCategoryQuickFilters();
  updateConditionQuickFilters();
}

function renderOfferTracker() {
  let offers;
  try {
    offers = loadOffers();
  } catch (error) {
    console.error(error);
    offerCount.textContent = "Offers unavailable";
    offersTracker.innerHTML = `<p class="empty-state" role="alert">${escapeHtml(error.message)}</p>`;
    return;
  }

  offerCount.textContent = `${offers.length} ${offers.length === 1 ? "offer" : "offers"}`;
  if (offers.length === 0) {
    offersTracker.innerHTML = '<p class="empty-state">Offers you make will appear here.</p>';
    return;
  }

  offersTracker.innerHTML = offers.slice().reverse().map((offer) => {
    const listing = Array.isArray(listings)
      ? listings.find((item) => item.id === offer.listingId)
      : null;
    const title = listing ? escapeHtml(listing.title) : "Item no longer available";
    const sellerName = listing ? escapeHtml(listing.seller.name) : "Seller";
    const statusClass = escapeHtml(String(offer.status).toLowerCase());
    const message = offer.message ? `<p>${escapeHtml(offer.message)}</p>` : "";
    const responseActions = offer.status === "Pending"
      ? `<div class="offer-response-actions">
          <button class="button button--primary" type="button" data-accept-offer="${escapeHtml(offer.id)}">Accept offer</button>
          <button class="button button--outline" type="button" data-reject-offer="${escapeHtml(offer.id)}">Reject</button>
        </div>`
      : "";
    return `
      <article class="offer-tracker-card">
        <div class="offer-tracker-card__heading">
          <div>
            <p class="eyebrow">${sellerName}</p>
            <h3>${title}</h3>
          </div>
          <span class="offer-status offer-status--${statusClass}">${escapeHtml(offer.status)}</span>
        </div>
        <div class="offer-tracker-card__prices">
          <span>Your offer</span><strong>${formatCurrency(offer.amount)}</strong>
          ${listing ? `<span>Asking price</span><span>${formatCurrency(listing.price)}</span>` : ""}
        </div>
        ${message}
        <p class="offer-tracker-card__date">Sent ${formatDate(offer.createdAt)}</p>
        ${responseActions}
      </article>
    `;
  }).join("");
}

offersTracker.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) {
    return;
  }

  const acceptButton = event.target.closest("[data-accept-offer]");
  const rejectButton = event.target.closest("[data-reject-offer]");
  if (!acceptButton && !rejectButton) {
    return;
  }

  try {
    if (acceptButton) {
      const result = acceptOffer(acceptButton.dataset.acceptOffer);
      listings = result.listings;
      renderListings();
      renderOfferTracker();
      offerActionFeedback.textContent = `Offer accepted at ${formatCurrency(result.offer.amount)}. The listing is reserved.`;
    } else {
      const rejectedOffer = rejectOffer(rejectButton.dataset.rejectOffer);
      renderOfferTracker();
      offerActionFeedback.textContent = `The ${formatCurrency(rejectedOffer.amount)} offer was rejected.`;
    }
  } catch (error) {
    console.error(error);
    offerActionFeedback.textContent = error.message;
  }
});

function updateCategoryQuickFilters() {
  const activeCategory = String(new FormData(searchForm).get("category") || "");
  categoryQuickFilters.querySelectorAll("[data-category-filter]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.categoryFilter === activeCategory));
  });
}

function updateConditionQuickFilters() {
  const activeCondition = String(new FormData(searchForm).get("condition") || "");
  conditionQuickFilters.querySelectorAll("[data-condition-filter]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.conditionFilter === activeCondition));
  });
}

function showListingDetail(listingId) {
  const listing = listings.find((item) => item.id === listingId);
  if (!listing) {
    return;
  }

  const photos = Array.isArray(listing.photos) ? listing.photos : [];
  const coverIndex = Number.isInteger(listing.coverPhotoIndex) ? listing.coverPhotoIndex : 0;
  const galleryPhotos = photos
    .map((photo, index) => typeof photo === "string" && photo.startsWith("data:image/") ? { photo, index } : null)
    .filter(Boolean);
  const activePhoto = galleryPhotos.find(({ index }) => index === coverIndex) || galleryPhotos[0];
  const image = activePhoto
    ? `<img data-detail-main-image src="${escapeHtml(activePhoto.photo)}" alt="${escapeHtml(listing.title)}">`
    : `<div class="detail-visual" aria-hidden="true">${escapeHtml(listing.visual)}</div>`;
  const thumbnails = galleryPhotos.length > 1
    ? `<div class="detail-gallery__thumbnails" role="group" aria-label="Item photos">
        ${galleryPhotos.map(({ photo, index }) => `
          <button class="detail-gallery__thumbnail${activePhoto.index === index ? " is-active" : ""}" type="button" data-detail-photo="${index}" aria-pressed="${activePhoto.index === index}" aria-label="Show photo ${index + 1} of ${escapeHtml(listing.title)}">
            <img src="${escapeHtml(photo)}" alt="" loading="lazy">
          </button>
        `).join("")}
      </div>`
    : "";
  const sellerName = escapeHtml(listing.seller.name);
  const pickupArea = String(listing.location);
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(pickupArea)}`;
  let buyerId;
  let buyerIdError = "";
  try {
    buyerId = getOrCreateBuyerId();
  } catch (error) {
    buyerIdError = error.message;
    console.error(error);
  }
  const interestedBuyerIds = Array.isArray(listing.interestedBuyerIds) ? listing.interestedBuyerIds : [];
  const alreadyInterested = buyerId ? interestedBuyerIds.includes(buyerId) : false;
  const interestCount = getListingInterestCount(listing);
  const quickOfferButtons = [80, 85, 90].map((percentage) => `
    <button class="quick-offer-chip" type="button" data-offer-percent="${percentage}" aria-pressed="false">
      ${percentage}% · ${formatCurrency(quickOfferAmount(listing.price, percentage))}
    </button>
  `).join("");

  detailContent.dataset.listingId = listing.id;
  detailContent.innerHTML = `
    <div class="detail-layout">
      <div class="detail-gallery">
        <div class="detail-hero">${image}</div>
        ${thumbnails}
      </div>
      <div class="detail-copy">
        <p class="eyebrow">${escapeHtml(listing.category)}</p>
        <h2 id="detail-title">${escapeHtml(listing.title)}</h2>
        <p class="detail-price">${formatCurrency(listing.price)}${listing.negotiable ? '<span>Negotiable</span>' : ""}</p>
        <p class="detail-description">${escapeHtml(listing.description)}</p>
        <div class="detail-interest" data-detail-interest>
          <button class="button button--primary" type="button" data-show-interest="${escapeHtml(listing.id)}"${alreadyInterested || buyerIdError ? " disabled" : ""}>${alreadyInterested ? "Interest shown" : "Show Interest"}</button>
          <button class="button button--outline" type="button" data-open-conversation="${escapeHtml(listing.id)}"${alreadyInterested ? "" : " hidden"}>Open conversation</button>
          <span data-detail-interest-count aria-live="polite">${interestCount} interested</span>
          <p data-interest-feedback role="status" aria-live="polite">${escapeHtml(buyerIdError || (alreadyInterested ? "Your interest has been recorded." : ""))}</p>
        </div>
        <section class="offer-panel" aria-label="Make an offer">
          <button class="button button--outline" type="button" data-toggle-offer="${escapeHtml(listing.id)}">Bargain / Make an Offer</button>
          <form class="offer-form" data-offer-form="${escapeHtml(listing.id)}" hidden>
            <label class="form-field" for="buyer-offer-amount">
              <span>Your offer (₹)</span>
              <input id="buyer-offer-amount" name="amount" type="number" min="1" step="1" required>
            </label>
            <div class="quick-offers" role="group" aria-label="Quick offer percentages">
              <span>Quick offers</span>
              ${quickOfferButtons}
            </div>
            <label class="form-field" for="buyer-offer-message">
              <span>Message (optional)</span>
              <textarea id="buyer-offer-message" name="message" rows="3" maxlength="500" placeholder="Share a question or pickup note."></textarea>
            </label>
            <div class="offer-form__actions">
              <button class="button button--outline" type="button" data-cancel-offer>Cancel</button>
              <button class="button button--gold" type="submit">Send offer</button>
            </div>
          </form>
          <p class="offer-feedback" data-offer-feedback role="status" aria-live="polite"></p>
        </section>
        <dl class="detail-facts">
          <div><dt>Condition</dt><dd>${escapeHtml(listing.condition)}</dd></div>
          <div><dt>Seller</dt><dd>${sellerName}</dd></div>
          <div><dt>Pickup area</dt><dd>${escapeHtml(listing.location)}</dd></div>
          <div><dt>Status</dt><dd>${escapeHtml(listing.status)}</dd></div>
          <div><dt>Listed</dt><dd>${formatDate(listing.createdAt)}</dd></div>
        </dl>
        <section class="pickup-info" aria-labelledby="pickup-info-title">
          <h3 id="pickup-info-title">Pickup and meetup</h3>
          <p>Arrange the exact handoff point directly with the seller. For your safety, meet in a public place.</p>
          <a href="${escapeHtml(mapUrl)}" target="_blank" rel="noopener noreferrer">View pickup area on map <span aria-hidden="true">↗</span></a>
        </section>
        <div class="detail-brand">
          <img src="assets/cc-logo.png" alt="Click & Claim C&C logo">
          <span>Local finds, shared locally</span>
        </div>
      </div>
    </div>
  `;
  detailContent.querySelectorAll('img[src="assets/cc-logo.png"]').forEach(registerLogoFallback);
  detailDialog.showModal();
}

detailContent.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) {
    return;
  }

  const quickOfferButton = event.target.closest("[data-offer-percent]");
  if (quickOfferButton) {
    const listing = listings.find((item) => item.id === detailContent.dataset.listingId);
    if (!listing) {
      return;
    }

    const amount = quickOfferAmount(listing.price, Number(quickOfferButton.dataset.offerPercent));
    detailContent.querySelector('[data-offer-form] [name="amount"]').value = String(amount);
    detailContent.querySelectorAll("[data-offer-percent]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button === quickOfferButton));
    });
    return;
  }

  const interestButton = event.target.closest("[data-show-interest]");
  if (interestButton) {
    recordInterest(interestButton.dataset.showInterest);
    return;
  }

  const thumbnail = event.target.closest("[data-detail-photo]");
  if (!thumbnail) {
    return;
  }

  const photoIndex = Number(thumbnail.dataset.detailPhoto);
  const activeListing = listings.find((listing) => listing.id === detailContent.dataset.listingId);
  const photo = activeListing && Array.isArray(activeListing.photos)
    ? activeListing.photos[photoIndex]
    : null;
  if (!Number.isInteger(photoIndex) || typeof photo !== "string" || !photo.startsWith("data:image/")) {
    return;
  }

  const mainImage = detailContent.querySelector("[data-detail-main-image]");
  if (!mainImage) {
    return;
  }
  mainImage.src = photo;
  detailContent.querySelectorAll("[data-detail-photo]").forEach((button) => {
    const active = Number(button.dataset.detailPhoto) === photoIndex;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
});

function recordInterest(listingId) {
  const listing = listings.find((item) => item.id === listingId);
  if (!listing) {
    return;
  }

  const feedback = detailContent.querySelector("[data-interest-feedback]");
  try {
    const buyerId = getOrCreateBuyerId();
    const interestedBuyerIds = Array.isArray(listing.interestedBuyerIds) ? listing.interestedBuyerIds : [];
    if (interestedBuyerIds.includes(buyerId)) {
      return;
    }

    const updatedListing = {
      ...listing,
      interestedBuyerIds: [...interestedBuyerIds, buyerId],
      interests: getListingInterestCount(listing) + 1
    };
    const updatedListings = listings.map((item) => item.id === listingId ? updatedListing : item);
    saveListings(updatedListings);
    listings = updatedListings;
    renderListings();
    renderOfferTracker();

    detailContent.querySelector("[data-detail-interest-count]").textContent = `${getListingInterestCount(updatedListing)} interested`;
    const button = detailContent.querySelector("[data-show-interest]");
    button.disabled = true;
    button.textContent = "Interest shown";
    feedback.textContent = "Your interest has been recorded for this item.";
    detailContent.querySelector("[data-open-conversation]").hidden = false;
    openConversationForListing(listingId);
  } catch (error) {
    console.error(error);
    feedback.textContent = error.message;
  }
}

let selectedPhotos = [];
let photoPreviewUrls = [];
let selectedCoverIndex = 0;

function clearPhotoPreviews() {
  photoPreviewUrls.forEach((url) => URL.revokeObjectURL(url));
  photoPreviewUrls = [];
  photoPreview.replaceChildren();
  photoPreview.hidden = true;
}

function renderPhotoPreviews() {
  clearPhotoPreviews();
  selectedPhotos.forEach((file, index) => {
    const url = URL.createObjectURL(file);
    photoPreviewUrls.push(url);

    const figure = document.createElement("figure");
    figure.className = `photo-preview__item${index === selectedCoverIndex ? " photo-preview__item--cover" : ""}`;
    const image = document.createElement("img");
    image.src = url;
    image.alt = `Preview of selected photo ${index + 1}`;
    const caption = document.createElement("figcaption");
    caption.textContent = index === selectedCoverIndex ? `Photo ${index + 1} · Cover` : `Photo ${index + 1}`;
    const coverButton = document.createElement("button");
    coverButton.className = "photo-preview__cover";
    coverButton.type = "button";
    coverButton.dataset.setCover = String(index);
    coverButton.setAttribute("aria-pressed", String(index === selectedCoverIndex));
    coverButton.textContent = index === selectedCoverIndex ? "Cover photo" : "Set as cover";
    const removeButton = document.createElement("button");
    removeButton.className = "photo-preview__remove";
    removeButton.type = "button";
    removeButton.dataset.removePhoto = String(index);
    removeButton.setAttribute("aria-label", `Remove photo ${index + 1}`);
    removeButton.textContent = "Remove";
    figure.append(image, caption, coverButton, removeButton);
    photoPreview.append(figure);
  });
  photoPreview.hidden = selectedPhotos.length === 0;
}

function updatePhotoInput() {
  const transfer = new DataTransfer();
  selectedPhotos.forEach((file) => transfer.items.add(file));
  photoInput.files = transfer.files;
}

function readPhotoAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error(`Unable to read photo "${file.name}".`));
      }
    }, { once: true });
    reader.addEventListener("error", () => {
      reject(reader.error || new Error(`Unable to read photo "${file.name}".`));
    }, { once: true });
    reader.readAsDataURL(file);
  });
}

photoInput.addEventListener("change", () => {
  selectedPhotos = Array.from(photoInput.files);
  selectedCoverIndex = 0;
  renderPhotoPreviews();
});

photoPreview.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) {
    return;
  }

  const coverButton = event.target.closest("[data-set-cover]");
  if (coverButton) {
    const coverIndex = Number(coverButton.dataset.setCover);
    if (Number.isInteger(coverIndex) && coverIndex >= 0 && coverIndex < selectedPhotos.length) {
      selectedCoverIndex = coverIndex;
      renderPhotoPreviews();
    }
    return;
  }

  const removeButton = event.target.closest("[data-remove-photo]");
  if (!removeButton) {
    return;
  }

  const index = Number(removeButton.dataset.removePhoto);
  if (!Number.isInteger(index) || index < 0 || index >= selectedPhotos.length) {
    return;
  }

  selectedPhotos.splice(index, 1);
  if (index === selectedCoverIndex) {
    selectedCoverIndex = selectedPhotos.length > 0 ? Math.min(index, selectedPhotos.length - 1) : 0;
  } else if (index < selectedCoverIndex) {
    selectedCoverIndex -= 1;
  }
  updatePhotoInput();
  renderPhotoPreviews();
});

listingDialog.addEventListener("close", () => {
  editingListingId = null;
  listingForm.reset();
  selectedPhotos = [];
  selectedCoverIndex = 0;
  clearPhotoPreviews();
  photoField.hidden = false;
  listingFormTitle.textContent = "Create a listing";
  listingSubmit.textContent = "Create listing";
});

function showListingForm() {
  editingListingId = null;
  listingForm.reset();
  listingFormMessage.textContent = "";
  selectedPhotos = [];
  selectedCoverIndex = 0;
  clearPhotoPreviews();
  photoField.hidden = false;
  listingFormTitle.textContent = "Create a listing";
  listingSubmit.textContent = "Create listing";
  listingDialog.showModal();
  document.querySelector("#listing-title").focus();
}

function showEditListingForm(listingId) {
  const listing = listings.find((item) => item.id === listingId);
  if (!listing) {
    return;
  }

  editingListingId = listing.id;
  listingForm.reset();
  listingForm.elements.namedItem("title").value = listing.title;
  listingForm.elements.namedItem("category").value = listing.category;
  listingForm.elements.namedItem("condition").value = listing.condition;
  listingForm.elements.namedItem("price").value = String(listing.price);
  listingForm.elements.namedItem("negotiable").checked = Boolean(listing.negotiable);
  listingForm.elements.namedItem("location").value = listing.location;
  listingForm.elements.namedItem("description").value = listing.description;
  listingForm.elements.namedItem("sellerName").value = listing.seller.name;
  listingForm.elements.namedItem("sellerEmail").value = listing.seller.contact || "";
  listingFormMessage.textContent = "";
  selectedPhotos = [];
  selectedCoverIndex = 0;
  clearPhotoPreviews();
  photoField.hidden = true;
  listingFormTitle.textContent = "Edit listing";
  listingSubmit.textContent = "Save changes";
  listingDialog.showModal();
  document.querySelector("#listing-title").focus();
}

document.querySelectorAll('[data-action="start-listing"]').forEach((button) => {
  button.addEventListener("click", showListingForm);
});

listingGrid.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) {
    return;
  }

  if (event.target.closest("[data-clear-filters]")) {
    searchForm.reset();
    return;
  }
  if (event.target.closest("[data-clear-price-range]")) {
    searchForm.elements.namedItem("minPrice").value = "";
    searchForm.elements.namedItem("maxPrice").value = "";
    renderListings();
    return;
  }
  if (event.target.closest("[data-retry-marketplace]")) {
    window.location.reload();
    return;
  }
  if (event.target.closest('[data-action="start-listing"]')) {
    showListingForm();
    return;
  }

  const editButton = event.target.closest("[data-edit-listing]");
  const viewButton = event.target.closest("[data-view-listing]");
  if (viewButton) {
    showListingDetail(viewButton.dataset.viewListing);
    return;
  }
  if (editButton) {
    showEditListingForm(editButton.dataset.editListing);
    return;
  }

  const deleteButton = event.target.closest("[data-delete-listing]");
  if (!deleteButton) {
    return;
  }

  const listing = listings.find((item) => item.id === deleteButton.dataset.deleteListing);
  if (!listing || !window.confirm(`Delete "${listing.title}"? This cannot be undone.`)) {
    return;
  }

  const updatedListings = listings.filter((item) => item.id !== listing.id);
  try {
    saveListings(updatedListings);
    listings = updatedListings;
    renderListings();
  } catch (error) {
    console.error(error);
    storageError = error;
    renderListings();
  }
});

conversationDialog.addEventListener("click", (event) => {
  if (event.target === conversationDialog || event.target.closest("[data-close-conversation]")) {
    conversationDialog.close();
  }
});

detailDialog.addEventListener("click", (event) => {
  if (event.target === detailDialog || event.target.closest("[data-close-detail]")) {
    detailDialog.close();
  }
});

listingGrid.addEventListener("change", (event) => {
  if (!(event.target instanceof HTMLSelectElement) || !event.target.matches("[data-listing-status]")) {
    return;
  }

  const listingId = event.target.dataset.listingStatus;
  const nextStatus = event.target.value;
  const allowedStatuses = ["Available", "Bargaining", "Reserved", "Sold"];
  const listing = listings.find((item) => item.id === listingId);
  if (!listing || !allowedStatuses.includes(nextStatus)) {
    return;
  }

  const updatedListings = listings.map((item) => (
    item.id === listingId ? { ...item, status: nextStatus } : item
  ));
  try {
    saveListings(updatedListings);
    listings = updatedListings;
    renderListings();
  } catch (error) {
    console.error(error);
    storageError = error;
    renderListings();
  }
});

document.querySelectorAll('[data-action="close-listing"]').forEach((button) => {
  button.addEventListener("click", () => listingDialog.close());
});

listingDialog.addEventListener("click", (event) => {
  if (event.target === listingDialog) {
    listingDialog.close();
  }
});

categoryQuickFilters.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) {
    return;
  }

  const filterButton = event.target.closest("[data-category-filter]");
  if (!filterButton) {
    return;
  }

  searchForm.elements.namedItem("category").value = filterButton.dataset.categoryFilter;
  renderListings();
});

conditionQuickFilters.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) {
    return;
  }

  const filterButton = event.target.closest("[data-condition-filter]");
  if (!filterButton) {
    return;
  }

  searchForm.elements.namedItem("condition").value = filterButton.dataset.conditionFilter;
  renderListings();
});

listingForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (storageError) {
    listingFormMessage.textContent = storageError.message;
    return;
  }

  const formData = new FormData(listingForm);
  const draft = {
    title: String(formData.get("title")).trim(),
    category: String(formData.get("category")),
    condition: String(formData.get("condition")),
    price: formData.get("price"),
    location: String(formData.get("location")).trim(),
    description: String(formData.get("description")).trim(),
    sellerName: String(formData.get("sellerName")).trim()
  };
  const validationErrors = validateListingDraft(draft, selectedPhotos);
  if (validationErrors.length > 0) {
    listingFormMessage.textContent = validationErrors.join(" ");
    return;
  }

  const photosToSave = [...selectedPhotos];
  const coverPhotoIndex = selectedCoverIndex;
  const listingBeingEdited = editingListingId
    ? listings.find((item) => item.id === editingListingId)
    : null;
  listingSubmit.disabled = true;
  listingFormMessage.textContent = "";
  try {
    const photos = await Promise.all(photosToSave.map(readPhotoAsDataUrl));
    const listing = {
      ...(listingBeingEdited || {}),
      id: listingBeingEdited ? listingBeingEdited.id : `listing-${crypto.randomUUID()}`,
      title: draft.title,
      category: draft.category,
      condition: draft.condition,
      price: Number(draft.price),
      negotiable: Boolean(formData.get("negotiable")),
      location: draft.location,
      description: draft.description,
      seller: {
        name: draft.sellerName,
        contact: String(formData.get("sellerEmail") || "").trim()
      },
      status: listingBeingEdited ? listingBeingEdited.status : "Available",
      interests: listingBeingEdited ? listingBeingEdited.interests : 0,
      visual: listingBeingEdited ? listingBeingEdited.visual : "📦",
      color: listingBeingEdited ? listingBeingEdited.color : "blue",
      photos: listingBeingEdited ? listingBeingEdited.photos : photos,
      coverPhotoIndex: listingBeingEdited ? listingBeingEdited.coverPhotoIndex : coverPhotoIndex,
      createdAt: listingBeingEdited ? listingBeingEdited.createdAt : new Date().toISOString()
    };
    if (listingBeingEdited) {
      const updatedListings = listings.map((item) => item.id === listing.id ? listing : item);
      saveListings(updatedListings);
      listings = updatedListings;
    } else {
      listings = appendListing(listings, listing);
    }
    searchForm.reset();
    renderListings();
    listingDialog.close();
  } catch (error) {
    console.error(error);
    listingFormMessage.textContent = error.message;
  } finally {
    listingSubmit.disabled = false;
  }
});

searchForm.addEventListener("input", renderListings);
searchForm.addEventListener("change", renderListings);
searchForm.addEventListener("reset", () => requestAnimationFrame(renderListings));
renderListings();
