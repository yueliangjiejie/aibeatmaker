// The funnel's two moments, recorded in this browser only.
//
// A static export has no request log, so the site keeps its own record: every
// event is appended to window.__shipsiteFunnel (the last 100 kept), mirrored
// into window.dataLayer when an analytics layer already exists, and written
// once to the console. Nothing here touches the network, throws, or runs
// before a visitor interacts, so the instrument's audio path is never at risk.

export type FunnelEventName = "use" | "result";

export type FunnelEventPayload = {
  /** Why it happened: build_starter_beat_press, playback_start, first_playable_loop, first_export. */
  reason: string;
  /** Where it happened, so two surfaces sharing a reason stay apart. */
  surface: string;
  /** 1-based position in the loop, when the moment belongs to a step. */
  step?: number;
};

export type FunnelEventRecord = FunnelEventPayload & { name: FunnelEventName; at: number };

declare global {
  interface Window {
    __shipsiteFunnel?: FunnelEventRecord[];
  }
}

/** How many records this browser keeps; older ones fall off the front. */
const MAX_RECORDS = 100;

/** One session reports at most one result — the first loop or the first export. */
let resultReported = false;

/** Record one funnel moment. Safe to call from any handler, any number of times. */
export function trackFunnelEvent(name: FunnelEventName, payload: FunnelEventPayload): void {
  if (typeof window === "undefined") return;
  if (name === "result" && resultReported) return;

  try {
    const record: FunnelEventRecord = { ...payload, name, at: Date.now() };
    const log = window.__shipsiteFunnel ?? (window.__shipsiteFunnel = []);
    log.push(record);
    if (log.length > MAX_RECORDS) log.splice(0, log.length - MAX_RECORDS);
    const dataLayer = (window as unknown as { dataLayer?: unknown[] }).dataLayer;
    if (Array.isArray(dataLayer)) dataLayer.push({ event: `funnel_${name}`, ...record });
    console.info("[shipsite:funnel]", name, payload.reason, record);
  } catch {
    // Recording a funnel step must never disturb the instrument.
    return;
  }

  if (name === "result") resultReported = true;
}

/** The hero entry point is a plain page link named "Build a starter beat". */
const BUILD_CTA = /build a starter beat/i;

/** Watch presses on that link — or on anything a page marks with data-funnel-cta —
 * so the funnel sees the hero entry point as well as the transport. Returns the
 * uninstaller; call it from an effect, never during render. */
export function watchFunnelCtas(): () => void {
  if (typeof document === "undefined") return () => {};
  const onClick = (event: Event) => {
    const target = event.target as Element | null;
    const el = target && typeof target.closest === "function" ? target.closest("a, button") : null;
    if (!el) return;
    if (!el.hasAttribute("data-funnel-cta") && !BUILD_CTA.test(el.textContent ?? "")) return;
    trackFunnelEvent("use", { reason: "build_starter_beat_press", surface: "home_hero_cta" });
  };
  document.addEventListener("click", onClick, true);
  return () => document.removeEventListener("click", onClick, true);
}
