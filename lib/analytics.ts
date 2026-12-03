// The site's one analytics helper (owner-accounts.md 94-118; run_qa_checks
// reads its events on the preview). page_view, the task funnel (task_start /
// task_complete / task_error), export and tool_job all go through here: one
// place builds the body and posts it to the site's own Worker at
// /api/_site/events, on the preview as well as in production. The owner's
// analytics ids in lib/site-config.json (analyticsTags) only add the
// third-party mirror, and components/site/SiteAnalytics loads those in
// production only.

export type EventProps = Record<string, string | number | boolean>;

const ENDPOINT = "/api/_site/events";

let attemptId: string | null = null;
let taskStarted = false;
let taskCompleted = false;
let taskErrored = false;
let jobReported = false;
let firstGrooveReported = false;

function randomId(): string {
  const bytes = new Uint8Array(8);
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

// One attempt per page load, held in memory only: no storage, no cookie.
function attempt(): string {
  if (!attemptId) attemptId = randomId();
  return attemptId;
}

function currentPath(): string {
  const path = window.location.pathname || "/";
  return path.startsWith("/") ? path : `/${path}`;
}

type AnalyticsWindow = Window & {
  gtag?: (...args: unknown[]) => void;
  plausible?: (event: string, options?: { props?: EventProps }) => void;
  clarity?: (...args: unknown[]) => void;
  __shipsiteEvents?: { name: string; path: string; at: string }[];
};

function mirror(name: string, props: EventProps): void {
  const w = window as AnalyticsWindow;
  try {
    if (typeof w.gtag === "function") w.gtag("event", name, props);
    if (typeof w.plausible === "function") w.plausible(name, { props });
    if (typeof w.clarity === "function") {
      w.clarity("event", name);
      w.clarity("set", "funnel_step", name);
    }
  } catch {
    // A tag that fails never breaks the tool.
  }
}

// owner-accounts.md 106: every event is also readable in the page itself, on
// the preview and in production, for whoever checks the site's measurement.
function record(name: string, path: string): void {
  const w = window as AnalyticsWindow;
  try {
    w.__shipsiteEvents = w.__shipsiteEvents || [];
    w.__shipsiteEvents.push({ name, path, at: new Date().toISOString() });
  } catch {
    // A frozen window never breaks the tool.
  }
}

export function track(name: string, props: EventProps = {}): void {
  if (typeof window === "undefined") return;
  const body = JSON.stringify({ name, path: currentPath(), props });
  let sent = false;
  try {
    if (typeof navigator.sendBeacon === "function") {
      sent = navigator.sendBeacon(ENDPOINT, new Blob([body], { type: "application/json" }));
    }
  } catch {
    sent = false;
  }
  if (!sent) {
    try {
      void fetch(ENDPOINT, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body,
        keepalive: true,
      }).then(
        (response) => {
          void response.body?.cancel();
        },
        () => {},
      );
    } catch {
      // Offline: the event is simply lost.
    }
  }
  record(name, currentPath());
  mirror(name, props);
}

// The first page_view of a document says how the visitor arrived; later ones
// (a client-side navigation) leave entrance out.
export function trackPageView(): void {
  if (typeof window === "undefined") return;
  const nav = performance.getEntriesByType?.("navigation")?.[0] as
    | PerformanceNavigationTiming
    | undefined;
  let entrance = true;
  if (nav && nav.type === "reload") {
    entrance = false;
  } else if (document.referrer) {
    try {
      entrance = new URL(document.referrer).host !== window.location.host;
    } catch {
      entrance = true;
    }
  }
  track("page_view", { entrance });
}

export function trackTaskStart(props: EventProps = {}): void {
  const retry = taskStarted;
  taskStarted = true;
  track("task_start", { ...props, attempt_id: attempt(), retry });
}

export function trackTaskComplete(props: EventProps = {}): void {
  if (taskCompleted) return;
  taskCompleted = true;
  track("task_complete", { ...props, attempt_id: attempt() });
}

export function trackTaskError(reason: string, props: EventProps = {}): void {
  if (taskErrored) return;
  taskErrored = true;
  track("task_error", { ...props, attempt_id: attempt(), reason });
}

export function trackExport(props: EventProps = {}): void {
  track("export", props);
}

export function trackToolJob(props: EventProps = {}): void {
  if (jobReported) return;
  jobReported = true;
  track("tool_job", props);
}

/** The visitor's first edit to the pattern — the groove exists from then on. */
export function trackFirstGroove(props: EventProps = {}): void {
  if (firstGrooveReported) return;
  firstGrooveReported = true;
  track("first_groove", props);
}

/** A project file saved from the tool (a local save or a download). */
export function trackSaveProject(props: EventProps = {}): void {
  track("save_project", props);
}

/** A checkout started. Nothing in this free-first launch sells yet; the
 *  platform's own change turns payments on and calls this then. */
export function trackCheckout(props: EventProps = {}): void {
  track("checkout", props);
}

/** A purchase completed. As with trackCheckout, the free-first launch has
 *  nothing to buy until the platform turns payments on. */
export function trackPurchase(props: EventProps = {}): void {
  track("purchase", props);
}
