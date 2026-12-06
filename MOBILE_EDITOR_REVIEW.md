# Phone editor and user-record review — December 6, 2026

Base `1475cee`; writer and release owner Codex. Branch
`codex/mobile-step-pages-20261206`. This replaces the earlier assumption that
an internally scrolling desktop grid was sufficient phone adaptation.
ShipSite continues to audit read-only; no parallel source/release work.

## Product behavior

- Phones edit four touch-sized steps at a time, using Previous/Next buttons;
  wider small screens and phone landscape edit eight. All 32 steps remain
  reachable. Desktop restores the complete 32-step view.
- Short phones (viewport height <=740px) and low landscape viewports use two
  instrument groups, Drums and Perc + 808. Taller portrait can show all eight
  tracks. The group containing bass is always accessible with a labeled button.
- Low landscape gives the editing workspace priority: the site header/title
  move out of the visible toolbar, while picture help and Pro remain in More.
  Controls and cells stay at least 44px high. The small-screen instrument column
  uses the existing pictograms instead of covering the steps with long labels.
- Voice/volume/mute/solo expand beneath each mobile pattern row; they do not
  preserve the desktop's fixed-width columns. Expanded mixing/settings/help
  and the rest of the site can require normal vertical scrolling. Menus scroll
  within the available height; the basic step editor no longer needs sideways
  dragging. Clear is available in More on all screen sizes.
- View paging, instrument grouping and orientation do not modify notes, kit,
  mute, solo, volume, tempo, swing, history, saved data, entitlement or exports.
  Keyboard track selection focuses a visible step and selects the right group.
- Phone FAQs and the hi-hat tutorial now describe Previous/Next paging and
  Sounds instead of instructing users to drag the old desktop grid sideways.
- Prices, checkout, license server, database, analytics provider, model and CI
  are unchanged.

## Browser and regression evidence

Chrome responsive-device mode, using native UI through CUA:

| Viewport | Inspection / actions |
| --- | --- |
| 390x823 | Four wide steps, all eight tracks; Next reveals steps 5–8 |
| 320x667 | Four steps, instrument group buttons, four visible tracks |
| 844x390 | Eight steps, four tracks, switch to Perc + 808; visit last page |
| 667x375 | Pattern and all transport controls visible; voice/mix expansion and download menu fit horizontally |
| 568x320 | Basic four-track editor fits; Play/Pause succeeds |
| Desktop | Full grid returns after leaving device mode |

Actual browser actions reached 808 step 32, toggled it and produced preview
status, then downloaded MIDI. Parsed file: format 1, 480 PPQ, conductor plus eight
instrument tracks, each ending at tick 3840 (two bars). The added final 808 note
starts at tick 3732 with the template's swing. Display paging did not shorten it.

`tests/mobile-editor.mjs` checks every visible page covers steps 0–31 exactly
once, both ends clamp, rotation keeps the edited region, the 808 group can be
selected, desktop restores hidden cells and musical state remains byte-for-byte
unchanged. Pro regressions, 17 license lifecycle scenarios, five subscription
assertions and the 42-page build/SEO gate passed.

These are Chrome emulator and implementation checks, not physical iPhone/Safari
or Android device tests. No automated CDP overflow scan was run through the
native-only browser channel. A read-only Console measurement attempt met Chrome's
paste-protection warning; it was left enabled and the expression did not run.
No numerical DOM overflow claim is derived from that attempt. Acceptance is
specific to the inspected viewports and actual reachable controls, not a blanket
claim covering all pages/devices. Expanded controls may scroll vertically.

## Supplied usage record: evidence and limits

Source: owner's pasted summary of a previous recording (received December 6;
recording itself was not replayed in this task). At 00:02 the visitor followed
Open the drum machine from the Google landing page; at 00:06 they started
hip-hop playback; at about 00:20 they returned to the landing page.

Supported finding: the CTA and playback path were discoverable in that session.
The summary does not establish whether the visitor edited, exported, tried to
pay, encountered an error, or why they navigated back. Fourteen seconds is not
evidence of satisfaction or a pricing objection. It is not a controlled test
of this new layout.

Decision: prioritize reachable Play/steps/templates and mobile interaction
before drawing conclusions about another paid tier. Keep monitoring the existing
First Playback -> First Edit -> Pro Offer Viewed -> Pro Checkout Click funnel;
use actual orders for revenue. Further supplied recordings should distinguish
orientation, viewport, repeated taps, visible occlusion, first edit/export and
navigation back, while treating automated recording summaries as hypotheses.


## Integration with subsequent main changes

Preserved `ffad206` draft autosave/restore, keep nudge and family-guide pricing
links and `512392e` scoped ShipSite title assignment. Phone tutorial edits touch
only the hi-hat article and three phone FAQs, outside the two assigned guides.
New onboard/draft/keep hints now sit after the grid in normal document flow,
with readable text and a 44px Restore button. They no longer cover pagination
or drum cells. Recovery and save behavior are retained. The combined version
requires and runs the new autosave regression as well as the prior gates.
The original phone interactions above were checked before this hint placement
integration; no new physical-device or browser visual pass is claimed for it.
