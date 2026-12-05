# aibeatmaker.org

This is the canonical repository. ShipSite's previous implementation and history
are preserved separately; see [repository consolidation](REPOSITORY_CONSOLIDATION.md)
before choosing a build or deployment entrypoint.

Static prototype for an AI beat making product. The current preview builds a local two-bar drum pattern from style and energy presets and synthesizes eight tracks in the browser. It includes four synth kits, per-track voice selection, mute/solo, and a level fader. It supports named BPM quick picks, Swing, MIDI export, and browser-synthesized WAV export; it does not call an AI model or load licensed sample recordings.

## Cloudflare Workers

- Local preview: `bash build.sh && npx wrangler dev`
- Deploy the existing Worker: `bash build.sh && npx wrangler deploy`
- Worker name: `aibeatmaker` (must match the existing Cloudflare Worker)

The build script copies public site files, `og.png`, `favicon.ico`, `404.html`, the self-hosted font CSS + woff2 files, the pricing page, and the trust pages (about/contact/privacy/terms) into `dist/`, including `robots.txt` and `sitemap.xml`, and generates static HTML from two generators: the landing pages (five genre guides plus 808/drum-machine/beat-generator) from `seo-pages.mjs`, and the blog posts, `/blog/` index, and `/feed.xml` from `blog-pages.mjs`. `hash-assets.mjs` then appends an 8-char content hash (`?v=`) to every asset URL so the Worker can serve them with `max-age=31536000, immutable`; keep the `?v=` pattern in `src/index.js` if you change the hash length. The Worker serves those files as static assets, redirects `http` and `www` to the bare https origin, renders `404.html` for HTML navigations that match nothing, and the root custom domain remains configured in Cloudflare.

Fonts are self-hosted in `assets/fonts/` (license-friendly Google Fonts woff2, variable-weight subsets for DM Sans and Space Grotesk). Update `fonts.css` when changing families and re-download the woff2 files.

After validation, `indexnow.mjs` pushes every sitemap URL to the IndexNow network (Bing et al.) and drops the key self-verification file (`<key>.txt`) into dist; the key itself lives in `indexnow.json`. Push failures never fail a build — they retry on the next deploy.

## Pro licensing

Pricing and comparisons live at `/pricing`. Pro adds two synth kits (808 Deluxe, Tape), removal of the 30-beat local-save cap subject to browser capacity, and 24-bit WAV format. The Worker verifies signed receipt keys and durable activation/refund state through `LICENSE_DB`; the browser restores Pro by verifying its stored receipt key online. Historical signed keys remain valid unless revoked. New purchases are paused until provider checkout, email delivery and browser activation are verified.

`src/license.js` checks Waffo's RSA-SHA256 signature, the configured store/product, USD currency and price version, then records orders and events in D1. It uses stable per-order license keys, a delivery lease and Resend idempotency. Refunds revoke order access and cannot be undone by replaying a purchase callback. Apply `migrations/license/0001_pro_delivery.sql` before deploying. See [PRO_DELIVERY_HANDOFF.md](PRO_DELIVERY_HANDOFF.md) for exact bindings, tests, merchant observations and remaining acceptance. The manual issuer requires the same securely configured signing secret and does not bypass revocation checks.

Buyer emails use **Resend** (`RESEND_API_KEY`, sender `pro-keys@aibeatmaker.org`). The existing `EMAIL` binding is preserved but is not a fulfillment fallback. Missing Resend configuration fails closed rather than acknowledging a delivery that did not happen. The support inbox is `support@aibeatmaker.org`; verify current routing and mailbox delivery before restoring purchases.

See [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md) for product scope, audit notes, and launch checklist.
