# Click & Claim

A neighborhood Buy & Sell Marketplace for discovering local items, making offers, and connecting directly with sellers.

## Brand logo

The supplied rounded gold-and-navy C&C emblem is saved at `assets/cc-logo.png`. It is used in the favicon, navigation, hero, and listing cards. To replace it, overwrite that file with the updated brand image; no other code changes are needed.

If the logo file is unavailable, the header, hero, footer, and listing cards show a compact navy-and-gold `C&C` fallback. Accessible brand labels remain available.

## Run locally

The app has no runtime dependencies. ES modules require HTTP, so do not open `index.html` directly from a `file://` URL.

In PowerShell, from the project root, start a static server:

```powershell
python -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000) in a browser. Stop the server with `Ctrl+C`.

## Demo data and tests

The marketplace initializes six sample listings in browser local storage, including a queen-size bed priced at `1500`. Search, category filtering, and condition filtering work in the current scaffold. Data is saved under the `click-claim:listings:v1` local-storage key. Clearing that key restores the initial seed on the next page load; the in-app demo reset control is planned for a later step.

Run the storage regression tests with Node.js 18 or newer:

```powershell
npm test
```

## Development roadmap

See [COMMIT_PLAN.md](./COMMIT_PLAN.md) for the 66-commit implementation roadmap and exact commit commands. The first six commits are on `main`; subsequent batches are kept separate for review.