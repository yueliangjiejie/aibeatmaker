# Repository consolidation — 2026-12-05

The owner authorized consolidating `yueliangjiejie/aibeatmaker-org` into
`yueliangjiejie/aibeatmaker`. Both repositories were verified public today.

## One active source

- Canonical repository: https://github.com/yueliangjiejie/aibeatmaker
- Production source: the root static site, `build.sh`, `src/index.js` and
  `wrangler.jsonc` (Worker `aibeatmaker`).
- ShipSite GitHub binding: repository ID `1455650075`, `aibeatmaker`, public.
- The original `aibeatmaker-org` repository is retained. It is not deleted,
  archived, renamed or made private by this consolidation.
- PR #3 (email login/Watcha) and PR #4 (first-sale offer) remain separate drafts.
  Consolidation does not authorize merging their unfinished payment flows.

## Preserved code and history

These repositories have no common ancestor and use different applications.
The ShipSite implementation is Next.js/React; the production implementation is
a static site with a Worker. A root-level merge would replace production files.

`reference/shipsite-legacy/` is a Git subtree of ShipSite's latest version branch,
`shipsite/run_2f1ac63c-bb6`, commit
`c25c77f11a3bf87b664bca58af49887452d8e498`. Unlike the legacy default branch,
this version includes the later backend and analytics work. Its source and
ancestry are preserved without rewriting authors or changing root entrypoints.

Every fetched branch tip from the old repository is also preserved under a
tag named `archive/shipsite-legacy/2026-12-05/<original-branch>`; see
`reference/shipsite-legacy-refs.json`. These include legacy main, Clarity, the
growth/parents-guide branches and individual task branches. Tags retain their
original commits and make them accessible in the canonical repository without
introducing competing active development branches.

The reference directory is not part of the production build's explicit copy
list. Its nested workflows are not root GitHub workflows. Its configuration,
dependencies, images, pricing, product claims and backend are historical inputs,
not approved production configuration. Do not run its deploy scripts or apply
its database migrations as part of the root deployment.

## Functional migration queue

This is repository consolidation, not a completed migration of every feature.
Review the following independently against the existing product before porting:

| Legacy work | Review before production use |
| --- | --- |
| `lib/beat/project.ts`, `BeatDeck.tsx` | Triplet mode, per-step velocity and project-file import/export; reconcile the 16-step legacy format with the current two-bar editor and preserve existing saves/share links. |
| `lib/beat/kits.ts`, `synth.ts`, `presets.ts` | Compare sound and rhythm quality; synthesis parameters are not a licensed sample library. |
| `lib/analytics.ts`, `SiteAnalytics.tsx`, growth branches | Reconcile with actual Plausible/Clarity and the pending PR #4 funnel; do not add duplicate tracking. |
| `backend/`, `worker.mjs` | Review authentication, event validation, migrations, D1 bindings and security headers; do not replace the live license webhook. |
| Parents-guide and blog branches | Compare against the existing 40-page inventory; port useful text to the root generators rather than adding a second competing URL. |
| Pricing/content configuration | Old subscription/sample-library claims are not the product scope. The owner's approved next offer is $2.99 USD once, still subject to merchant/fulfillment verification in PR #4. |

## Collaboration and acceptance

Codex integrates canonical code and releases. ShipSite should submit narrowly
scoped changes to canonical branches/PRs and provide actual run/job/step evidence.
Do not publish a sealed legacy snapshot over canonical main. Use one writer per
task. Keep DeepSeek as the selected ShipSite model.

GitHub binding alone is not enough: ShipSite's `project.source_repo_url` and
cached commit metadata still referred to the old repository at the initial
readback. ShipSite has been asked to reconcile these fields and run a read-only,
non-deploying check against canonical main. The root ShipSite workflow was
installed in PR #5; successful runner execution remains a separate acceptance
item and must not be inferred from an Active workflow or an accepted request.

Validation for this consolidation: compare root production sources and clean
build artifacts against the canonical base, run the existing SEO gate, verify
the subtree against its source commit, and verify all archival refs remotely.
These checks do not claim the archived Next.js app or its payments are ready.

## Recorded consolidation validation

- Clean root build: passed; existing SEO validation covered all 40 pages.
- Production output comparison: 57 files, zero SHA-256 differences from the
  clean canonical base `e6aa1ca840a737e9268802013ce75240b2f11893`.
- Imported subtree equals original source tree
  `4f6aff1397a9c574626ffb37069cfe7f9c631c33`.
- The newly written coordination files pass `git diff --check`. The unchanged
  legacy `components/native/registry.tsx` contains an existing extra blank line
  at EOF; it is preserved so the subtree remains byte-identical.
- The historical credential-pattern scan examined 174 text blobs with no
  matches for the limited token/private-key patterns checked. This is not a
  general security review of the archived application.
- IndexNow submission failed in the local network environment. Build/SEO
  validation succeeded; no search-submission or indexing success is claimed.
