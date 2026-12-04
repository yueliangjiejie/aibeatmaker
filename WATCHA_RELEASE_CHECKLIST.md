# Login / Watcha closeout — 2026-12-04

This is the seven-item login/payment release checklist. It supplements the ShipSite HANDOFF; it is not a claim that ShipSite's own seven QA checks have passed.

| # | Check | Current evidence / remaining action | Result |
|---|---|---|---|
| 1 | Source, syntax and static build | `node --check src/index.js`, `node --check app.js`, `node --check pricing.js`, `bash build.sh`, and `git diff --check` passed after merging the incoming Clarity commits through `f51c193`, with the Clarity/account privacy wording reconciled. SEO validation covered all 40 public pages. IndexNow delivery failed locally; static generation and validation passed. | Passed locally after integration |
| 2 | Account identity and access contract | `node tests/watcha-account.mjs` uses real SQLite with the committed migration. Covers stable server IDs, code replay rejection, daily send limits across successful logins, reset, logout, and unknown provider responses. Email/payment responses are simulated. | Passed locally; not a real transaction |
| 3 | Actual D1 binding and migration | Existing `beatmaker-production` ID is configured locally as `AUTH_DB`. Inspect current remote bindings before deploy; retain ShipSite contact/events bindings. Apply the migration without deleting existing tables, then verify the account tables remotely. | Pending; migration not applied remotely |
| 4 | Real email sign-in and recovery | Configure `AUTH_SECRET` and email delivery secrets safely. Verify delivery, wrong/expired codes, a second browser restoring the same account, and logout. Never include codes or session tokens in logs. | Pending |
| 5 | Watcha sandbox product and pricing | Use the owner's Agent credential to query/reuse an application and sandbox permanent entitlement. Confirm the owner's $19 USD price is supported; do not silently convert currency. Runtime API Key and entitlement must belong to the same environment/application. | Pending credential and actual product mapping |
| 6 | Sandbox purchase and entitlement | Through product APIs, verify purchase-required → owner sandbox purchase → granted for the same account; test failures staying closed. A redirect, purchase URL or mock response is not proof of payment. Check provider-supported refund/revocation separately. | Pending |
| 7 | Production release | Independently confirm live activation/product configuration and secrets, verify the exact deployed revision, then inspect formal HTML, routes, CSP and login/payment behavior. Live activation/real charges require explicit authorization. Do not deploy this branch while rows 3–6 are unresolved. | Blocked by rows 3–6 |

## Concrete handoff

- Worker: `aibeatmaker`; entry: `src/index.js`.
- Git remote for this local work: `yueliangjiejie/aibeatmaker`. ShipSite separately reports `yueliangjiejie/aibeatmaker-org`; reconcile repository/Worker ownership before allowing either pipeline to publish.
- D1: `beatmaker-production`, binding `AUTH_DB`; migration: `migrations/0001_accounts.sql`.
- Worker secrets: `AUTH_SECRET`, `WATCHA_API_KEY`, `WATCHA_ENTITLEMENT_ID`; email delivery uses existing `RESEND_API_KEY` or a verified `EMAIL` binding. Agent credentials never belong in Worker secrets.
- Watcha account setup entry: https://pay.watcha.cn/console/account. This repository contains no Watcha Agent credential, real API Key, or fabricated entitlement ID.
- Legacy Waffo verification/webhook remain supported. Older browser-only Pro flags require re-entering the original key; no unverified local flag grants paid access.
- Submitted code is reviewable source, not permission to announce working production checkout. Public paid-account/refund copy in this branch must only be deployed with the verified implementation.
- User images, screenshots and planning documents are excluded from this commit.
