# aibeatmaker.org

Static prototype for an AI beat making product. The current preview builds a local two-bar drum pattern from style and energy presets and synthesizes eight tracks in the browser. It includes four synth kits, per-track voice selection, mute/solo, and a level fader. It supports named BPM quick picks, Swing, MIDI export, and browser-synthesized WAV export; it does not call an AI model or load licensed sample recordings.

## Cloudflare Workers

- Local preview: `bash build.sh && npx wrangler dev`
- Deploy the existing Worker: `bash build.sh && npx wrangler deploy`
- Worker name: `aibeatmaker` (must match the existing Cloudflare Worker)

The build script copies public site files, `og.png`, `favicon.ico`, `404.html`, the self-hosted font CSS + woff2 files, the pricing page, and the trust pages (about/contact/privacy/terms) into `dist/`, including `robots.txt` and `sitemap.xml`, and generates static HTML from two generators: the landing pages (five genre guides plus 808/drum-machine/beat-generator) from `seo-pages.mjs`, and the blog posts, `/blog/` index, and `/feed.xml` from `blog-pages.mjs`. `hash-assets.mjs` then appends an 8-char content hash (`?v=`) to every asset URL so the Worker can serve them with `max-age=31536000, immutable`; keep the `?v=` pattern in `src/index.js` if you change the hash length. The Worker serves those files as static assets, redirects `http` and `www` to the bare https origin, renders `404.html` for HTML navigations that match nothing, and the root custom domain remains configured in Cloudflare.

Fonts are self-hosted in `assets/fonts/` (license-friendly Google Fonts woff2, variable-weight subsets for DM Sans and Space Grotesk). Update `fonts.css` when changing families and re-download the woff2 files.

After validation, `indexnow.mjs` pushes every sitemap URL to the IndexNow network (Bing et al.) and drops the key self-verification file (`<key>.txt`) into dist; the key itself lives in `indexnow.json`. Push failures never fail a build — they retry on the next deploy.

## Pro licensing

Pricing and comparisons live at `/pricing`. Pro unlocks in the studio: two exclusive synth kits (808 Deluxe, Tape), unlimited saved beats, 24-bit WAV export. The gate is stateless: `app.js` posts the pasted license key to `/api/license/verify` on the Worker, which checks an HMAC signature (`LICENSE_SECRET` secret) over a base64url payload (`{ v, product, keyId, iat, orderId }`). Keys look like `AIM1.<payload>.<sig>` and are issued two ways: by `license-issuer.mjs` by hand (`LICENSE_SECRET=<secret> node license-issuer.mjs <n>`; fix the duplicate phrase there: prints n keys), or automatically by the Waffo webhook at `/api/license/webhook`, which verifies `X-Waffo-Signature` (RSA-SHA256 over `${t}.${rawBody}` with the `WAFFO_WEBHOOK_PUBLIC_KEY` secret copied from the Waffo dashboard), dedupes on `(eventType, eventId)`, issues a key, and emails it to `data.buyerEmail`.

Buyer emails are delivered through **Resend** (`RESEND_API_KEY` secret, domain `aibeatmaker.org` verified with a `resend._domainkey` DKIM TXT record; sender `pro-keys@aibeatmaker.org`). The `send_email` binding (`EMAIL`) stays as fallback but on the Workers free plan it can only reach verified destination addresses, so Resend is required for buyers. Support inbox: `support@aibeatmaker.org` is a Cloudflare Email Routing rule forwarding to the owner's Gmail (MX + SPF on the zone; verified end to end 2026-11-28).

## Watcha entitlement checkout

New Pro checkout uses Watcha's permanent entitlement API (`POST /v1/entitlements/access`). Users verify an email code; the Worker stores a random stable `user_id` mapped to the verified email in D1, then sends only that ID to Watcha. Sessions are stored as hashed bearer tokens in D1 and delivered through a Secure, HttpOnly cookie. Required bindings/secrets: D1 `AUTH_DB`, Worker secrets `AUTH_SECRET`, `WATCHA_API_KEY`, `WATCHA_ENTITLEMENT_ID`, and the existing `RESEND_API_KEY` (or verified `EMAIL` binding). Apply `migrations/0001_accounts.sql` and bind the resulting database as `AUTH_DB` before deploy. The Worker must fail closed when account or payment configuration is missing.

Keep `/api/license/verify` and `/api/license/webhook` for existing Waffo license buyers. Watcha sandbox application, permanent entitlement, `$19 USD` price support/configuration, a successful email-code flow, and a purchase/access recheck must be verified before production deployment. Do not use the Agent credential as a Worker secret.

Run `node tests/watcha-account.mjs` (Node 22 with `node:sqlite`) for the account/entitlement contract checks against real SQLite and simulated email/provider responses. See [WATCHA_RELEASE_CHECKLIST.md](WATCHA_RELEASE_CHECKLIST.md) for the seven release checks and unresolved external configuration. This integration branch must not be deployed before the real environment checks pass.

See [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md) for product scope, audit notes, and launch checklist.
