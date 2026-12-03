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

function mirror(name: string, props: EventProps): void {
  const w = window as unknown as {
    gtag?: (...args: unknown[]) => void;
    plausible?: (event: string, options?: { props?: EventProps }) => void;
    clarity?: (command: string, event: string) => void;
  };
  try {
    if (typeof w.gtag === "function") w.gtag("event", name, props);
    if (typeof w.plausible === "function") w.plausible(name, { props });
    if (typeof w.clarity === "function") w.clarity("event", name);
  } catch {
    // A tag that fails never breaks the tool.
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
