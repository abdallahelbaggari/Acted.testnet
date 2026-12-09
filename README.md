# Acted — Testnet

Everyday digital tools for the Pi Network: tasks and notes, lists and habits, calculators (including GPA/CGPA), unit converter, QR studio, PDF studio (merge, split, PDF↔Word, PDF↔images, compress, rotate, page numbers), image tools (resize, max file size, convert), text & Word, weather, world clock and generators.

This repository is the **Testnet** app only. Mainnet and testnet are separate repositories and separate Cloudflare projects.

## Cloudflare Pages
- Framework preset: None · Build command: (empty) · Output directory: `/`
- Address: https://acted-testnet.pages.dev (check the exact address in Cloudflare)
- Variables and secrets: `PI_API_KEY` (secret, from this app in develop.pi). Optional: `PI_VALIDATION_KEY`.

## Pi Developer Portal
- App URL and development URL: this project's pages.dev address.
- Domain verification: put the key in `validation-key.txt` (or in `PI_VALIDATION_KEY`).
- Pi SDK sandbox: `auto` — on only inside the develop.pi desktop sandbox (set in `js/config.js`).

## Structure
- `index.html`, `css/app.css`, `js/app.js` — the app (no build step)
- `js/qr.js` — QR code encoder; `js/pdf-lib.min.js` — PDF library (MIT, see `js/pdf-lib.LICENSE.md`)
- `js/vendor/jszip.min.js` — ZIP and .docx files (MIT, see `js/vendor/jszip.LICENSE.md`); `js/vendor/pdfjs/` — PDF reading and rendering (Apache-2.0)
- `functions/api/` — weather and approximate location (same-origin, via `server/wx.js`)
- `functions/` — `/approve`, `/complete`, `/cancel-payment`, `/validation-key.txt`
- `privacy.html`, `terms.html` — policies
