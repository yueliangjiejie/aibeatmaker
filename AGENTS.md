# Project collaboration

Read `COORDINATION.md` before changing or releasing this project.

- Canonical repository: `yueliangjiejie/aibeatmaker`. Preserve the legacy
  `reference/shipsite-legacy/` archive; do not deploy it.
- Codex currently owns source changes, commits, merges, migrations and releases.
  ShipSite owns read-only audits and growth recommendations. This includes CI:
  ShipSite must not bootstrap/update workflows while Codex is the writer.
- Before work, check the real checkout, branch, dirty files and latest remote
  main. Preserve other contributors' changes and user documents. Never force
  push, reset or overwrite another contributor's work.
- An ownership transfer must record the task scope, base SHA, branch, active
  writer, release owner and handback. Explicit later user directions take
  precedence; keep one writer for an overlapping scope at a time.
- ShipSite reports findings with the URL/file, reproduction, expected behavior,
  severity and acceptance criteria. Codex implements and publishes; ShipSite
  rechecks the exact delivered version without silently fixing it itself.
- No duplicate engineer runs, automatic merges/releases or recurring source
  edits. A read-only review must not start a build/deploy pipeline.
- Keep the current DeepSeek selection. Do not mix account/Watcha drafts into
  the Waffo/license release or claim payment readiness from fixture tests.
- For application releases run the relevant regressions and `bash build.sh`,
  then verify production content, assets and version. Documentation-only
  collaboration changes do not require redeploying the application.
