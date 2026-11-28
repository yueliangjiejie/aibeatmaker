// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.

/** Every string the site's code uses, in the primary language. */
const primary = {
  // chrome
  siteName: "Beatmaker",
  faqHeading: "Frequently asked questions",
  mobileSoundsLabel: "Per-track sounds",
  swingAria: "Swing amount",
  clearToast: "Pattern cleared — Z brings it back.",
  demoReloaded: "Demo beat reloaded.",
  shareManual: "Couldn't copy automatically — the link is in the address bar.",
  exportFailed: "The render failed in this browser — try again.",
  contactFormHeading: "Send a message",
  skipLink: "Skip to the beat maker",
  headerCta: "Open the beat maker",
  footerTagline: "A free browser drum machine. Plan beats on the grid, export WAVs, share them by link.",
  footerHeading: "Product",
  // deck frame
  deckAria: "Beatmaker step sequencer",
  transportAria: "Transport",
  gridAria: "Step grid: tap to place or clear a hit, drag to paint a run",
  tracksLabel: "Tracks",
  play: "Play",
  stop: "Stop",
  playAria: "Play the beat",
  stopAria: "Stop the beat",
  bpmLabel: "BPM",
  bpmAria: "Tempo in BPM",
  swingLabel: "Swing",
  kitLabel: "Kit",
  kitAria: "Kit",
  tripletLabel: "Triplet",
  tripletAria: "Triplet mode: 12 steps per bar",
  clearLabel: "Clear",
  clearAria: "Clear the pattern",
  patternUntitled: "Untitled pattern",
  // states
  statusIdle: "{name} loaded — press Play to hear it.",
  statusPlaying: "Playing {name} — {bpm} BPM.",
  errorBpmRange: "Set a tempo between 60 and 240 BPM — the loop plays anywhere in that range.",
  kitSoundsLabel: "{name} — {count} sounds",
  soundAria: "{track} sound",
  stepAriaOff: "{track}, step {n}",
  stepAriaOn: "{track}, step {n}, {level}",
  velAccent: "accent",
  velNormal: "normal",
  velSoft: "soft",
  // undo + toast
  undoToast: "Undone: {action}.",
  undoNothing: "Nothing to undo.",
  undoAddStep: "added {track} on step {n}",
  undoRemoveStep: "removed {track} from step {n}",
  undoPaintAdd: "painted steps with a drag",
  undoPaintRemove: "erased steps with a drag",
  undoVelocity: "set {track} step {n} to {level}",
  undoClear: "cleared the pattern",
  undoKit: "switched the kit",
  undoSound: "changed the {track} sound",
  undoTriplet: "switched triplet mode",
  undoPreset: "loaded the {name} pattern",
  undoOpen: "opened a project",
  undoDemo: "reloaded the demo beat",
  // first-visit tooltip + legend
  tooltipBody: "Press Play or hit Space. Shift+click a lit step to soften or accent it.",
  tooltipDismiss: "Got it",
  legend: "Space plays or stops, Z undoes, Shift+click a lit step makes it softer or louder.",
  // export
  exportLabel: "Export WAV",
  exportHint: "Renders your pattern to a 16-bit WAV in this browser — nothing uploads.",
  exportWorking: "Rendering your WAV…",
  exportResult: "{file} — {seconds} s of audio, 16-bit, {size}.",
  exportErrorBpm: "Set a tempo between 60 and 240 BPM first — export follows the tempo you set.",
  exportUpsell: "Releasing this beat? A Creator licence certificate covers one track for good.",
  upsellLink: "See Creator",
  exportWaveAria: "Waveform of the exported beat",
  // save / open / share
  saveLabel: "Save",
  saveToast: "Saved to this browser.",
  saveProjectLabel: "Download project",
  projectDownloaded: "Project file downloaded — keep it anywhere.",
  openLabel: "Open project",
  openAria: "Open a saved project file",
  errTooLarge: "That file is too large for a Beatmaker project — projects are a few kilobytes.",
  errNotProject: "That file is not a Beatmaker project — open a .json project saved from this tool.",
  errNotProjectNamed: "{file} is not a Beatmaker project — open a .json project saved from this tool.",
  errTempoRange: "This project's tempo is out of range — Beatmaker plays between 60 and 240 BPM.",
  saveStatusIdle: "Demo beat loaded. Your edits are saved on this device as you work — {bpm} BPM, {kit} kit, {hits} hits.",
  saveStatusSaved: "Your beat is saved on this device — {bpm} BPM, {kit} kit, {hits} hits.",
  saveStatusOpened: "Opened {file} — your beat is saved on this device — {bpm} BPM, {kit} kit, {hits} hits.",
  saveStatusRecovered: "Recovered your last session — your beat is saved on this device — {bpm} BPM, {kit} kit, {hits} hits.",
  saveStatusShared: "Opened a shared link — your beat is saved on this device — {bpm} BPM, {kit} kit, {hits} hits.",
  shareLabel: "Copy share link",
  shareCopied: "Share link copied — it opens with this beat loaded.",
  pricingCheckoutCreator: "Subscribe to Creator — $9 per month",
  planComingSoon: "Coming soon",
  checkoutUnavailable: "Online checkout isn't connected right now. Write to us and we will set your subscription up directly.",
  contactLink: "Contact us",
  factsChecked: "Plan facts checked {date}",
  shareFallback: "Couldn't reach the clipboard — copy the page address from the bar; it carries your beat.",
  shareBroken: "That share link didn't parse — showing the demo beat instead.",
  reloadDemoLabel: "Reload demo beat",
  // presets
  presetLoad: "Load",
  presetLoaded: "Loaded {name} — {bpm} BPM, swing {swing}%.",
  presetAria: "Load the {name} starter pattern",
  // contact form
  contactEmailLabel: "Your email",
  contactMessageLabel: "Message",
  contactSubmit: "Send message",
  contactSending: "Sending…",
  contactSent: "Thanks — your message is stored. The site owner reads it and replies by email.",
  contactFailed: "That didn't go through — try again in a moment.",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
