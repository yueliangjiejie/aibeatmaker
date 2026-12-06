# Pro delivery repair — 2026-12-05

## Current price update — December 6, 2026

The owner set the offer to the **USD 19.00 anchor price with a new-user 50%
coupon** (`WSL7DAP6`, merchant-configured in Waffo: 50% off, one-time,
100 redemptions, no expiry). `WAFFO_ALLOWED_SUBTOTALS` now accepts
`2.99,9.50,19.00` — the 9.50 version covers coupon checkouts where Waffo
reports the discounted subtotal (historical payloads show subtotal pre-tax
and chargedAmount tax-inclusive). All price copy (pricing, terms, license
guide, parents guide, updates changelog) uses the $19 anchor + code; the
December 5 USD2.99 experiment remains history. Go-live is two-phase by
owner decision: the buy button stays disabled until the owner runs a real
test transaction (webhook → real email → paste-key activation), then a
follow-up deploy enables it.

## Previous price update — December 5, 2026

The owner confirmed changing the original Pro product to USD2.99 one-time and
unlisting Trial. The original product ID/name remain the fulfillment target.
`WAFFO_ALLOWED_SUBTOTALS` now accepts `2.99,19.00`, preserving historical paid
orders. Pricing, terms, the license guide and the parent guide use USD2.99;
the changelog retains the original USD19 launch as history. Purchases remain
paused until the real payment, email and cross-browser acceptance checks pass.
PR #4 is not required for this narrowly scoped price update and stays unmerged.
The merchant observation and release evidence below describe the earlier repair.

## Scope and release boundary

This repairs the existing Waffo/license delivery path. Email-account/Watcha PR #3
and the approved $2.99 offer PR #4 remain separate drafts. New purchase links on
the site are paused until provider checkout, email receipt and activation are
tested. Existing signed receipt keys and Free features remain supported.

The owner authorized a read-only check of their logged-in Waffo page. Observed:

- Store: `STO_5K5hEBAM856KvbzUxr7V07` (Aibeatmaker).
- Product: `PROD_5wIUaT3uSFPgAfwi9f5jnb`, **Beatmaker Pro — Lifetime**.
- Production, one-time, USD 19.00. No merchant price was changed.

## Implemented

- The input accepts up to 2,048 characters, matching the bounded server check;
  license fields are masked for Clarity. The original 80-character limit could
  not accept the issued format.
- Both Pro kits are in the per-track catalog and survive saved-state, share and
  undo/redo restoration. Unknown voices and invalid steps remain rejected.
- A saved/shared project retains paid voice data, while unverified Free playback
  renders the corresponding free voice without rewriting that project.
- Pro stores its receipt key locally and verifies online on restore, focus,
  relevant actions and periodically while visible. A local `pro=1` marker alone
  does not restore entitlement. Network failure downgrades paid execution while
  retaining the recovery key and saved projects; reconnecting can restore Pro.
- Correctly signed historical keys are imported into durable license records.
  Older customers may need to paste their receipt key once after this update.
- Waffo callbacks retain RSA-SHA256 verification over the original body, the
  official 45-minute past window and a tight 60-second future-skew window.
- Configured store, USD currency and merchant-owned product metadata/name are
  checked. The official SDK does not guarantee a `productId` webhook field, so
  the implementation does not invent one. If present,
  `productMetadata.beatmaker_product_id` must match the configured product ID;
  otherwise the verified exact product name is used with the store ID.
- Successful payment state, positive charge and an explicit subtotal-version
  allowlist are required. Validate subtotal rather than assuming a tax-inclusive
  charge equals the advertised price. Production accepts both 2.99 and 19.00;
  lifecycle tests read the deployed configuration's price allowlist.
- Durable orders/events, atomic event/order identity checks, delivery leases,
  stable per-order keys and Resend idempotency replace best-effort Cache API
  deduplication. A failed email remains retryable. Refund tombstones prevent
  replay or out-of-order purchase callbacks from reactivating refunded orders.
- First verification is recorded; successful refunds revoke associated order
  keys. Standalone manually issued keys can be revoked by their hash through
  authorized database operations; they do not magically acquire an order link.
- Privacy and terms describe local key storage, verification, delivery records
  and Resend. Unsupported mastered-audio/unlimited-capacity/future-kit claims
  are removed from the pricing copy. No secret values were read or changed.
- CSP, static routing, license signing secret/format and unrelated code remain
  intact. Pure browser synthesis is not tamper-proof server-side DRM.

## Database and release procedure

`LICENSE_DB` reuses the existing `beatmaker-production` database
`e77fb434-e445-41b7-99fc-8db15e534eaa`. It is not the separate ShipSite preview
database. `migrations/license/0001_pro_delivery.sql` only adds
`pro_license_orders`, `pro_license_keys`, `pro_license_events` and an index.
Existing contact, analytics and migration tables must remain intact.

1. Run `node tests/pro-delivery.mjs` and
   `node --experimental-sqlite tests/license-delivery.mjs`.
2. Run `bash build.sh` and the existing 40-page SEO gate.
3. Dry-run the Worker with the installed Wrangler. Run
   `tests/license-runtime.mjs <bundle/index.js>` with Miniflare available via
   `NODE_PATH` from that Wrangler's dependency directory. The test uses the
   installed official v4 configuration adapter and an inline bundle to avoid
   this environment's scriptPath loading failure.
4. Apply the additive SQL file to the verified production database, and verify
   the old tables plus the three new tables by name (no buyer data dump).
5. Commit/push/review; deploy the canonical root Worker `aibeatmaker`, preserving
   existing secrets and unrelated dashboard variables. Check the production
   HTML, current hashed app.js, API rejection behavior, CSP and deep links.

## Tests and remaining acceptance

Automated frontend tests exercise full-key input, both Pro-kit round trips,
invalid imports, receipt-key persistence, revocation, network recovery and the
Free/Pro audio boundary. Lifecycle tests use real RSA/HMAC and SQLite with
outbound email mocked. The workerd/real D1 runtime test covers legacy restore,
purchase, duplicate callbacks, email payload, refund and replay prevention.
These tests generate only local fixture signatures, never production keys.

Before restoring purchases, still verify:

- Reconfirm the merchant webhook configuration if it changes. On December 5,
  the logged-in Aibeatmaker LIVE webhook was enabled in Raw format at
  `https://aibeatmaker.org/api/license/webhook`; both `order.completed` and
  `refund.succeeded` were visibly selected. Test mode had no endpoint, and the
  LIVE detail page showed zero deliveries. No merchant setting was changed.
- A provider-supported test transaction and a real mailbox delivery, followed
  by full-key browser activation and restore in a second browser.
- Provider retries/refunds and the intended partial-refund policy. The current
  implementation revokes an order on any successful refund; do not assume that
  an absent refund amount means “not refunded.”
- Restore the website purchase link only after these checks. A 200 response,
  local fixture event or merchant API connection is not payment acceptance.
- Reconcile PR #3/#4 with this module and migration; they must not reintroduce
  stateless verification, the 80-character input or old paid-voice catalogs.

The provider's idempotency window is 24 hours. Persistent delivery state avoids
ordinary later duplicates, and retries use the same key/message. A crash after
the provider sends but before the database confirms delivery can still require
operator reconciliation; do not promise exactly-once external email forever.

## Production release evidence — December 5, 2026

- PR #7 merged as `84578cbc7175dd5364529fc832739e1bdfda264c`.
- A two-line pricing search-summary correction followed in
  `b483e2e0989e7e1fd6f5b713fdbeb9ae15d01d7c`.
- Final application deployment: Worker `aibeatmaker`, version
  `e14da947-5c91-4f84-b025-90d0e327940b`. Existing secrets and dashboard variables
  were preserved. The additive D1 migration was applied once; old tables remain.
- Production `app.js` exactly matched the built bytes, SHA256
  `30f06583a09533610a462dc7aa4046a69aafebe7ac3c78a8537c3f871111670c`.
- Live home contains the 2,048-character license input and Clarity mask. Pricing
  shows purchases paused, with truthful metadata. Privacy, terms, a genre deep
  link and the 40-URL sitemap returned 200; an unknown URL returned a real 404.
- Invalid-key POST returned the current handler's 401 with `no-store`; webhook
  GET returned 405. Chrome displayed the receipt recovery instructions and
  invalid-key feedback. This did not issue a license, send email or make a sale.
- Frontend regression, 16 signed lifecycle scenarios, real workerd/D1 runtime
  regression and the 40-page SEO gate passed. Email in automated tests was mocked.
  IndexNow submission failed, so no successful submission/indexing is claimed.
- PR #3 (account/Watcha) and PR #4 ($2.99 offer) remain open drafts, unmerged.
  The merchant still has the observed USD19 one-time product. Purchases remain
  paused pending the acceptance items above.
- ShipSite was told to stay read-only and not build/deploy/change price; Codex
  remains the source/release writer. Its status still reported GitHub had not
  started building, independent of the verified direct Worker deployment.

## Primary references

- [Waffo official webhook schema](https://github.com/waffo-com/waffo-pancake-sdk-go/blob/main/types.go)
- [Waffo webhook guide](https://github.com/waffo-com/waffo-pancake-sdk-go/blob/main/docs/webhook-guide.md)
- [Cloudflare D1 batch transactions](https://developers.cloudflare.com/d1/worker-api/d1-database/#batch)
- [Workers timing-safe comparison](https://developers.cloudflare.com/workers/examples/protect-against-timing-attacks/)
- [Resend idempotency](https://resend.com/docs/dashboard/emails/idempotency-keys)
