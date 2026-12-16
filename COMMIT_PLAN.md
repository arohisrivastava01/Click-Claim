# Click & Claim — 66-Commit Roadmap

Each numbered item is intended to be a small, independently reviewable commit. Follow the list in order and use the exact commit subject shown. Each commit should include only the files for that item. Commits #01–#06 are already present on `main`; the remaining roadmap runs through #66.

## Phase 1 — Setup, branding, and storage (Commits 01–10)

| # | Exact commit message | Scope |
|---|---|---|
| 01 | `chore: scaffold Click & Claim marketplace` | Add the static app shell, logo placement guide, and this roadmap. |
| 02 | `style: add Click & Claim theme tokens` | Define navy, gold, blue, surface, spacing, and typography tokens. |
| 03 | `style: build responsive marketplace base layout` | Add the shared page, navigation, hero, search panel, listing grid, and footer styles. |
| 04 | `feat: add categorized marketplace demo listings` | Add seed listings including a bed priced at 1500 and examples across categories. |
| 05 | `feat: persist marketplace listings in local storage` | Add versioned storage helpers and initialize demo listings once. |
| 06 | `feat: add listing and offer data models` | Define listing, contact, offer, and conversation data shapes. |
| 07 | `feat: add logo-aware brand presentation` | Add graceful logo fallback and consistent brand mark sizing/contrast. |
| 08 | `feat: add currency and date formatting helpers` | Add consistent price, date, and relative-time formatting. |
| 09 | `test: cover marketplace storage behavior` | Cover initialization, malformed saved data, and persistence behavior. |
| 10 | `docs: document local development setup` | Expand startup, browser storage, and logo setup instructions. |

## Phase 2 — Seller listings (Commits 11–20)

| # | Exact commit message | Scope |
|---|---|---|
| 11 | `feat: add seller listing form` | Add item title, category, condition, price, location, and description fields. |
| 12 | `feat: add multi-photo listing uploads` | Accept multiple product photos and preview selected images. |
| 13 | `feat: support removing listing photos` | Remove selected images before saving a listing. |
| 14 | `feat: allow sellers to choose a cover photo` | Set and visually identify the listing cover photo. |
| 15 | `feat: validate seller listing details` | Validate required fields, price, and image constraints with accessible feedback. |
| 16 | `feat: save new marketplace listings` | Persist valid listings and refresh the marketplace view. |
| 17 | `feat: edit listing details and asking price` | Load an existing seller listing into the form and save changes. |
| 18 | `feat: update listing availability status` | Allow sellers to set Available, Bargaining, Reserved, and Sold. |
| 19 | `feat: delete seller listings` | Add a confirmed delete action for owned listings. |
| 20 | `feat: add negotiable listing preference` | Store and display whether an asking price is negotiable. |

## Phase 3 — Discovery and item details (Commits 21–30)

| # | Exact commit message | Scope |
|---|---|---|
| 21 | `feat: render marketplace listing cards` | Show listing photo, title, price, condition, category, seller, and status. |
| 22 | `feat: search listings by keyword` | Search item names, descriptions, and pickup areas. |
| 23 | `feat: filter listings by category` | Add category filtering for all supported categories. |
| 24 | `feat: filter listings by condition` | Add condition filtering for New, Like New, Good, and Fair. |
| 25 | `feat: filter listings by price range` | Add minimum and maximum asking-price filters. |
| 26 | `feat: sort marketplace listings` | Add newest and ascending/descending price sorting. |
| 27 | `feat: add marketplace empty and error states` | Explain no-match results and recoverable loading/storage errors. |
| 28 | `feat: open listing detail view` | Add a responsive detail modal/drawer with item and seller information. |
| 29 | `feat: browse listing photo gallery` | Show all photos and let buyers change the active image. |
| 30 | `feat: show listing location and pickup details` | Present pickup area and seller-provided handoff information. |

## Phase 4 — Interest and bargaining (Commits 31–40)

| # | Exact commit message | Scope |
|---|---|---|
| 31 | `feat: record buyer interest in listings` | Add a Show Interest action associated with the item and buyer. |
| 32 | `feat: display listing interest counts` | Show interest totals and update the count immediately. |
| 33 | `feat: create buyer seller inquiry threads` | Open or reuse a conversation after a buyer expresses interest. |
| 34 | `feat: add bargain offer form` | Capture an offer amount and optional buyer message. |
| 35 | `feat: add quick offer percentage presets` | Offer 80%, 85%, and 90% of the asking price as shortcuts. |
| 36 | `feat: submit and track buyer offers` | Persist offers and show their pending state to both parties. |
| 37 | `feat: let sellers accept buyer offers` | Accept an offer and update the deal/listing state. |
| 38 | `feat: let sellers reject buyer offers` | Reject an offer and retain its outcome in the tracker. |
| 39 | `feat: let sellers send counter offers` | Submit a seller counter-price linked to the original offer. |
| 40 | `feat: synchronize offer and listing status` | Keep accepted, rejected, countered, reserved, and sold states consistent. |

## Phase 5 — Messaging, contacts, and buyer tools (Commits 41–50)

| # | Exact commit message | Scope |
|---|---|---|
| 41 | `feat: add buyer seller message thread` | Render conversation messages for a specific listing and buyer/seller pair. |
| 42 | `feat: send messages in marketplace threads` | Persist messages with sender and timestamp details. |
| 43 | `feat: add seller contact preferences` | Capture phone, WhatsApp, email, and preferred channel. |
| 44 | `feat: show seller contact options` | Display contact choices in the item detail view after buyer interest. |
| 45 | `feat: save and unsave marketplace listings` | Add per-browser watchlist controls to listing cards and details. |
| 46 | `feat: add saved listings view` | Browse, open, and remove bookmarked items. |
| 47 | `feat: add buyer and seller deal tracker` | List sent offers, received offers, counters, accepted claims, and sales. |
| 48 | `feat: add deal status filters` | Filter tracker entries by status and participant role. |
| 49 | `feat: add deal summary receipt card` | Summarize item, agreed price, parties, and next-step contact details with brand mark. |
| 50 | `feat: add navigation for marketplace workspaces` | Connect Explore, Sell, Saved, Deals, and Messages views. |

## Phase 6 — Demo, safety, and quality (Commits 51–58)

| # | Exact commit message | Scope |
|---|---|---|
| 51 | `feat: reset marketplace demo data` | Restore sample listings and clear demo-created state with confirmation. |
| 52 | `feat: add safe local meetup tips` | Explain public meetup, inspection, payment, and privacy precautions. |
| 53 | `style: polish marketplace mobile layouts` | Improve navigation, filters, cards, and forms on small screens. |
| 54 | `style: polish marketplace desktop layouts` | Tune content widths, spacing, and grid density at larger viewports. |
| 55 | `a11y: improve marketplace keyboard navigation` | Ensure dialogs, forms, and primary workflows are keyboard accessible. |
| 56 | `a11y: label marketplace controls and status` | Add accessible names, live updates, and clear focus indicators. |
| 57 | `fix: handle invalid and unavailable browser storage` | Show actionable feedback when browser storage cannot be used. |
| 58 | `fix: constrain uploaded listing photo sizes` | Validate image type and size and handle storage quota safely. |

## Phase 7 — Finalization and verification (Commits 59–66)

| # | Exact commit message | Scope |
|---|---|---|
| 59 | `refactor: remove duplicated marketplace rendering logic` | Consolidate related view helpers without changing behavior. |
| 60 | `fix: cover marketplace edge cases` | Resolve verified boundary cases in filters, offers, and listing state. |
| 61 | `test: verify marketplace buyer and seller flows` | Add focused regression coverage for listing, offer, and messaging flows. |
| 62 | `docs: complete Click & Claim setup and logo guide` | Document all features, logo placement, demo reset, and local setup. |
| 63 | `style: add branded deal and receipt surfaces` | Apply consistent navy/gold/blue brand styling to the deal summary. |
| 64 | `chore: verify production-ready marketplace assets` | Verify favicon/logo references and clean up unused app assets. |
| 65 | `chore: complete Click & Claim marketplace verification` | Run final checks and record supported browser and storage behavior. |
| 66 | `chore: finalize 60-commit marketplace delivery` | Verify the full implementation and the 60 additional commits on `main`. |

## Batch 1 — Commits #01–#05

These are the exact commands used for the first five commits; Batch 1 has already been pushed to `origin/main`.

```powershell
git add index.html README.md COMMIT_PLAN.md
git commit -m "chore: scaffold Click & Claim marketplace"
git add styles/tokens.css
git commit -m "style: add Click & Claim theme tokens"
git add styles/app.css
git commit -m "style: build responsive marketplace base layout"
git add src/data/seed.js src/app.js styles/app.css README.md COMMIT_PLAN.md
git commit -m "feat: add categorized marketplace demo listings"
git add src/lib/storage.js src/app.js
git commit -m "feat: persist marketplace listings in local storage"
```

## Batch 2 — Commits #07–#12

Run each pair separately. This batch is kept local for review before pushing.

```powershell
git add src/app.js styles/app.css COMMIT_PLAN.md
git commit -m "feat: add logo-aware brand presentation"
git add src/lib/format.js src/app.js styles/app.css
git commit -m "feat: add currency and date formatting helpers"
git add package.json tests/storage.test.js
git commit -m "test: cover marketplace storage behavior"
git add README.md
git commit -m "docs: document local development setup"
git add index.html src/app.js styles/app.css
git commit -m "feat: add seller listing form"
git add index.html src/app.js styles/app.css
git commit -m "feat: add multi-photo listing uploads"
```

## Batch 3 — Commits #13–#18

Run each pair separately. Do not push this batch until it has been reviewed.

```powershell
git add src/app.js styles/app.css COMMIT_PLAN.md
git commit -m "feat: support removing listing photos"
git add src/app.js styles/app.css
git commit -m "feat: allow sellers to choose a cover photo"
git add src/app.js src/lib/validation.js tests/listing-validation.test.js
git commit -m "feat: validate seller listing details"
git add src/app.js src/lib/storage.js tests/storage.test.js
git commit -m "feat: save new marketplace listings"
git add index.html src/app.js styles/app.css
git commit -m "feat: edit listing details and asking price"
git add src/app.js styles/app.css
git commit -m "feat: update listing availability status"
```
