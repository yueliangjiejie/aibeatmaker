# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
_(none yet)_

## Product decisions
- 2026-11-28 · Maker chose build: In the tree the publish check reads, root worker.mjs is this site's real Worker (plan flag WORKER_REQUIRED). (1) It serves the built pages exactly as the starte — why: The run's single failing check is again site_tree_unpublishable: the tree the publish check reads still holds the platform's starter static worker.mjs answering no /api route. Two backend-engineer rounds recorded this exact repair "done and (from run_4ed59f01-118)
- 2026-11-28 · Maker chose build_backend: worker.mjs in the published repository tree is this site's real Worker. It must (1) serve the built pages exactly as the starter static worker did (same asset b — why: The failing layer is the backend artifact, and the evidence shows the previous repair did not hold in the tree the checker reads: the run's final check reports the starter static worker.mjs answering no /api route, while the same run's engi (from run_67f06f8c-08f)
- 2026-11-28 · The site is free-first: no checkout control (data-shipsite-checkout) on any page or chrome component. The Creator plan on /pricing is a "Coming soon" status chip (strings.planComingSoon) with nothing to buy today; sign-i — why: free_first_entry_points blocks release while a checkout control exists; the deleted CheckoutNote also pointed at a /api/pay/checkout route the worker never had. (from run_a5dd0810-450)

## Open issues
- 2026-12-03 · QA keeps finding: content:section-anchor:/refunds/:frozen sections missing rendered anchors: #intro-offer-refund-rules, #published-on-the-day-stripe-subscriptions-launch, #non-affiliation — why: it blocked 2 QA rounds; fix its cause, and check an earlier fix did not bring it back [seen 2×] (from run_d84d7eac-28b-infra-qa)
- 2026-12-03 · QA keeps finding: real-use-control:grid-play:kick-step-13: clicking it left it null (the page answered 0 s after the change), in Chromium — why: it blocked 2 QA rounds; fix its cause, and check an earlier fix did not bring it back [seen 2×] (from run_d84d7eac-28b-infra-qa)
- 2026-11-28 · frozen_copy_cut /refunds/ is a platform-store defect — do not spend engineer rounds on it: the approved-copy store's /refunds/ doc is 488 words of which only 157 are reachable from tree or plan (born content/refunds.json — why: Three runs converge (a5dd0810, 67f06f8c, 4ed59f01): born page flagged "136 of 488 words"; verbatim freeze restore failed round 2 ("section Subscription Cancellation (69 words) was removed"); adding the freeze hero raised carried words 136→157 — the ceiling of  (from run_4ed59f01-118)
- 2026-11-28 · The save-open acceptance sample "open-restores-project" ships a corrupt project file (its base64 decodes to malformed JSON); a valid replacement was proposed via propose_sample_amendment (valid project: 96 BPM, Acoustic  — why: The platform-authored sample byte string `eyJicG06OzYs…` cannot parse, so the tool must reject it ("not a Beatmaker project") and the case would fail for the right reason; QA's arbiter decides on the amendment, and the hedge (save-status always carries "… · 96 (from run_a5dd0810-450)
- 2026-11-27 · render_draft 的首屏图未能出图：Cloudflare 浏览器三轮全忙（site_browser_busy）。已保存并 self_check 通过的首屏草稿（含 390px 网格修复：@media(max-width:520px) 下 .grid 缩至 58px 标签列+16 列、gap 3px、无横向滚动）随设计契约交接，构建阶段按该草稿复核首屏即可，不必重画。 — why: 平台浏览器资源占用是暂时的平台缺陷，不是设计缺陷；草稿本身已通过源码级自检。 (from run_e1c92901-a68-design)

## Lessons
- 2026-12-03 · The site's measurement lives in components/site/SiteAnalytics.tsx mounted once in components/PageRenderer.tsx's <body>: production-only vendor tags built from lib/site-config.json analyticsTags, and the page_view post. l — why: The live page loaded no analytics tag and POST /api/_site/events answered 404 because the table, not the route, was missing; a later run should re-check the table and the analyticsTags keys, not rebuild the wiring. (from run_d84d7eac-28b)
- 2026-11-28 · D1 schema changes on this site go in a NEW numbered file under backend/migrations/ and are applied with wrangler d1 migrations apply; editing an already-applied migration never re-runs it (d1_migrations records it). The  — why: backend/lib/db.mjs's idempotent bootstrap also self-repairs that exact drift (PRAGMA-guarded ADD COLUMN before the index create), so a missed migration degrades to a working route, not a 5xx — keep that guarantee when touching the schema. (from run_4ed59f01-118)
- 2026-11-28 · Verify a worker.mjs repair against the file the publish check reads, at the END of the run: route literals must sit in worker.mjs itself, the worker must be booted against the built output with every /api route exercised — why: run_67f06f8c-08f recorded the backend repair "done and verified", yet its final check still saw the starter static worker — the verification did not cover the checked file, or later rounds (spent hunting git history for the /refunds/ store text) reverted it. (from run_67f06f8c-08f)
- 2026-11-28 · A plan-backend site must ship a real worker.mjs, never the starter's static one. Beatmaker's Worker must serve the built pages AND answer exactly: POST /api/_site/events (D1 shipsite_events), POST /api/_site/contact (D1  — why: run_a5dd0810-450 built all pages in its rounds but left the starter static worker.mjs, so publish failed (site_tree_unpublishable: plan says WORKER_REQUIRED, worker answers no /api route, every page call to /api would 404). owner-accounts.md lines 94-97, 155-1 (from run_a5dd0810-450)
- 2026-11-28 · site_chrome_contract: SiteHeader must keep `currentPath?: string` accepted as an optional prop even though usePathname() drives aria-current (FrozenCopy/NativeToolHome compile against its props), and nav/footer groups mu — why: Round 1 removed currentPath as "no longer needed"; the next build check failed again ("props must accept optional currentPath"). Keep it as a fallback: `const pathname = usePathname() ?? currentPath ?? "/"`. (from run_a5dd0810-450)
