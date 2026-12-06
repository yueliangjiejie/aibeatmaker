# Studio-first conversion review — December 6, 2026

Phone layout note: the sideways-scroll approach below is superseded by
MOBILE_EDITOR_REVIEW.md; desktop and the paid offer remain as recorded.

Owner request: remove front-screen clutter, put the real tool first, and agree
on a practical paid offer with ShipSite. Base `efabb5e`; Codex owns all source
and releases. This supersedes the homepage hierarchy in FAMILY_UI_REVIEW.md;
its larger fonts, instrument pictograms and illustrated guides are retained.

## Delivered layout

- The editor is the first main section. Only the short heading, Play, 15-template
  selector, Download, Sounds and More precede the grid. Settings move below it.
- The default view is instrument previews plus 32 editable steps. Sounds reveals
  the existing voice selectors, volume, mute and solo. More holds save/load,
  share, undo/redo and picture help. Menus dismiss after actions/outside clicks
  or Escape. Old DOM controls, anchors and keyboard shortcuts remain available.
- The desktop Chrome screenshot shows all eight instrument rows before the
  upgrade strip. At 390px and 320px the header and controls stay in the viewport;
  only the step region scrolls horizontally. This is browser inspection, not
  a claim of testing with nonreading family users or every device size.

## Paid offer and ShipSite advice

ShipSite coordinator reply in `turn_58a79e45072848388129` recommends option B:
keep the promised free MIDI/16-bit WAV; charge for six extra kits, 24-bit export
and removal of the 30-save cap (browser storage limits apply). Do not launch a
subscription before its product/UI is ready, and do not call 24-bit better sound.
Its advice was based on the supplied verified facts, not an independent page
recheck; the previous browser-based audit timed out. Paid kits live in the sound
selectors, not the rhythm-template selector described in one reply sentence.

- Download offers basic WAV, Pro 24-bit WAV and MIDI. A Free visitor requesting
  24-bit sees an upgrade offer before any audio render/download; verified Pro
  uses the existing 24-bit renderer. Free WAV and MIDI remain available.
- Upgrade now has the original live Waffo Pro checkout, actual benefits,
  $19 one-time price, owner-approved WSL7DAP6 first-100 $9.50 promotion and tax
  note. Existing customers can expand receipt-key recovery. No proactive popup.
- Extra paid voices/kits and the save cap reach the same real purchase offer.
- `First Playback` records the first successful playback per page visit.
  `First Edit` records the first grid edit/template load independently of playback, `Pro Offer Viewed` with source, and `Pro Checkout Click` with source.
  Existing `Unlock Pro` and export events remain. Checkout clicks/activations
  are not proof of new paid orders; read payment records for revenue.
- Price, coupon, checkout product, payment server, allowlist, keys, databases,
  DeepSeek, CI and subscription implementation are unchanged. Pricing FAQ's
  stale two-kit sentence now matches the six-kit offer.

## Acceptance

Chrome: Play/Pause; template switch with autoplay; grid edit and Undo redraw;
Sounds expansion; paid export opens purchase dialog; 390px and 320px layouts;
390px download menu stays visible. Actual Free WAV downloaded and header read:
16-bit PCM, mono, 44,100 Hz, 284,646 frames. No live transaction made this round.

Regression: complete license input, all six kit save/restore paths, authorization
and refund downgrade, slow verification, Free/Pro WAV bit depth, duplicate IDs,
editor order and 15-template selector. Existing 17 Waffo lifecycle scenarios and
five subscription assertions passed. Build/SEO gate covers 42 URLs. IndexNow
403 is pre-existing; this work does not claim indexing or increased revenue.

## Release receipt

- Application commit `8df12a0`; Worker version
  `85f55d45-a035-46c0-bc92-f936b196310a`. Production homepage and asset bytes
  match the clean build (app.js SHA-256
  `6aa0ba2de2c84905a2fbadb572c31f772bc8defaf66846ff4d92706379904d41`;
  styles.css `b2bd518c2314f4950c65a9de2988d78627ebc90cc6982da10d14bda1dcabf93d`).
- Live Chrome: grid-first layout, Play/Pause, paid export offer and Escape menu
  dismissal verified. Real checkout shows the original lifetime Pro product at
  $19; applying existing WSL7DAP6 shows $9.50. No email/payment details entered
  and no purchase submitted in this round.
- During live checkout acceptance the merchant description still said two kits.
  Updated only that description through the signed-in Waffo product editor to
  six actual kits, preserving local-storage/online-verification/no-AI caveats.
  A new buyer checkout displays the new six-kit text; price remains $19.
  All other merchant settings were left as they were. Translation regeneration
  across every checkout language was not independently tested.
- Home, pricing, beginner/style/parent guides, local SVG and sitemap return 200;
  sitemap has 42 URLs; nonexistent route returns 404. Original source checkout
  was fast-forwarded with user documents preserved. ShipSite gets the same SHA
  and version for read-only acceptance, not permission to start a release.
