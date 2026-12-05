# Site memory

<!-- site-memory/1 -->

## Owner decisions
- 2026-12-05 · Consolidate both repositories into `yueliangjiejie/aibeatmaker`; retain `aibeatmaker-org` as the original history source. The active source is the root static site and `src/index.js`, not `reference/shipsite-legacy/`.
- 2026-12-05 · Keep DeepSeek. The approved next Pro offer is $2.99 USD once, pending merchant and fulfillment verification; PR #3 and PR #4 remain separate drafts.

## Never do
- Do not publish a sealed legacy snapshot over canonical main, deploy the reference app, or apply its D1 migrations. Coordinate one source writer per task and submit scoped PRs.

## Open issues
- ShipSite must reconcile the old `project.source_repo_url` and cached SHA with the canonical GitHub binding. The canonical workflow exists after PR #5; verify actual runner steps before claiming CI is restored.

## References
- `REPOSITORY_CONSOLIDATION.md` describes preserved history, production entrypoints and the functional migration queue.
