# First-sale plan and coordination — 2026-12-04

## What was observed

- Live pricing returned 200 and advertised $19 once with a Waffo purchase link. This confirms an entry exists, not successful checkout or fulfillment.
- ShipSite's seven-day conversion response reported 43 visits (source: Plausible); pricing views, checkout clicks and purchases were null. Treat these as unknown. The provider order query failed with `waffo_site_not_found`, while site-record synchronization failed with `site_db_not_found`; do not report these empty arrays as proven zero sales.
- ShipSite's payment catalog describes a different $9/month Creator product with premium sample kits and certificates. Those claims are not capabilities of the current browser-synth tool.
- ShipSite binds `yueliangjiejie/aibeatmaker-org`; the production-source checkout and Watcha PR #3 are in `yueliangjiejie/aibeatmaker`. This is a delivery/ownership divergence, not just slow coding.
- The latest inspected GitHub run had one failed read-only job with no runner/steps and two skipped jobs. The platform attributed the refusal to Actions budget; the available GitHub evidence did not independently establish the billing cause.

## Product and price hypothesis

Pro should have a small, explicit offer: two extra synthesized kits (808 Deluxe and Tape), 24-bit WAV format, and removal of the 30 locally saved beat cap subject to browser storage. Keep free MIDI/WAV and basic editing usable.

Proposed first-sale test: $2.99 USD once, without a subscription or invented scarcity. This is a hypothesis, not a validated optimal price. The owner was asked to choose $2.99 / $4.99 / $1.99; there is no confirmed new price yet. Merchant fees and the actual supported SKU/price must be checked before enabling the new offer. This branch retains the current $19 price and checkout until that is configured consistently.

## Changes prepared here

- A visible studio-toolbar link to Pro and a feature/pricing link inside the legacy license dialog.
- `upgrade_click`, `pricing_view` and `checkout` events using the existing Plausible client, with only static source/plan/displayed price properties. No email, title, pattern or purchase-success claims.
- Pricing copy accurately describes local storage and 24-bit synthesis instead of unlimited storage/mastered audio. Unimplemented future-kit promises removed.
- `AGENTS.md` establishes the canonical source, single writer/publisher and concrete handoff rules. These become repository instructions after merge; they do not reconfigure ShipSite by themselves.

## Minimal release path

1. Confirm the proposed one-time price and configure the matching merchant SKU/currency. Inspect the actual checkout amount before changing public pricing.
2. Verify payment -> signed webhook -> license email -> correct Pro unlock in the provider's supported test flow. Do not create a real self-purchase. A live transaction needs an authorized test buyer and explicit authorization.
3. Agree one canonical repo and release path. Bind/import/reconcile ShipSite's work into the canonical repo; keep other work in PRs. Codex owns this release integration; ShipSite's first task is narrow diagnostics/data and PR delivery, not a separate rebuild.
4. Publish one reviewed revision; confirm HTML/assets, merchant amount, callback and entitlement. Leave Watcha PR #3 as a separate gated integration until its environment checks pass.
5. Verify actual Plausible receipt/reporting for the three events. Define the corresponding goals in the dashboard if required. The code test proves emission, not analytics delivery.
6. Review pricing-view -> checkout -> confirmed purchase counts at 7 and 14 days. With only 43 reported visits, do not infer price elasticity or claim statistically meaningful conversion changes.

## ShipSite instruction already sent

Turn `turn_7a61d75eda3f4de0bde8` asks the coordinator to reconcile repository/offer drift and inspect the real CI/payment blocker. It explicitly forbids another rebuild, model switch, budget/visibility changes, price changes and deployment during the diagnostic turn. Acceptance is not a completed fix; check its reply and settings before assuming the contract is operational.
