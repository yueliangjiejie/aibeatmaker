# Site backend (the plan's Worker)

The site's Worker is the **root `worker.mjs`** — the one `wrangler.toml`'s `main`
points at and the one a deploy runs. It is the starter's whole static asset
pipeline, behavior-identical, plus the routes the plan's backend requires
(owner-accounts.md 94-97, 155-158, 71-72; done-criteria D04). The route
literals live inline in that file's `API_ROUTES` table — the entry a deployment
runs must carry them in its own source, with no indirection through an import,
so the module a checker reads is the module that answers.

| Route                | Method | What it does                                     |
| -------------------- | ------ | ------------------------------------------------ |
| `/api/_site/events`  | POST   | analytics intake -> D1 `shipsite_events`          |
| `/api/_site/contact` | POST   | contact intake -> D1 `shipsite_contact_messages`  |
| `/api/pay/plan`      | GET    | free-first entitlements, no session, no upstream  |

Every route answers JSON on every outcome: 2xx on accept, 4xx with
`{ error: { code, message } }` on a refused body, JSON 5xx with a stable
code when an upstream (D1) fails. A contract route never 404s and never
answers an HTML error page.

## Layout

- `worker.mjs` (root) — the entry: route table, static/asset serving, the
  transport rules (https + slash redirects, hashed-asset caching, preview
  noindex, security headers), and the JSON dispatch for the routes above.
- `backend/routes/*.mjs` — one module per route family (events, contact,
  pay-plan): input validation, the D1 write, the response shape.
- `backend/lib/*.mjs` — `api.mjs` (JSON/redirect helpers), `db.mjs` (D1
  queries), `validate.mjs` (body parsing and field checks).
- `backend/migrations/*.sql` — the D1 schema, applied per environment:
  `npx wrangler d1 migrations apply DB --env preview --remote`
  (and `--env production`).

## Resources

`wrangler.toml` records the D1 binding `DB` for production (top level and
`[env.production]`: `aibeatmaker-production`) and for the preview environment
(`[env.preview]`: `aibeatmaker-preview`), a separate database per environment
so QA's rows never reach visitors' data.

## Editing the Worker

Edit the root `worker.mjs` directly; there is no second copy to keep in step.
Add a route by adding its literal to `API_ROUTES` and its module under
`backend/routes/`.
