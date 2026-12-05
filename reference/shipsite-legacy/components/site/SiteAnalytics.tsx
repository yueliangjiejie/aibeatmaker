"use client";

// The owner's measurement tags, loaded from lib/site-config.json
// (analyticsTags) on the production build only: a preview reads them never.
// Every vendor snippet is the vendor's bootstrap written as ordinary code —
// no inline script text, so the production CSP's script-src (no
// 'unsafe-inline') never blocks a tag — and the only addresses this file
// creates are the vendors' own script URLs. An id the owner changes in
// Studio lands in site-config and needs no code change here.
//
// The site's own event record is separate: lib/analytics.ts posts every
// event to the site's Worker at /api/_site/events, on preview and in
// production alike, and this component mirrors the page view into it.

import { useEffect, useMemo } from "react";
import { usePathname } from "next/navigation";

import siteConfig from "../../lib/site-config.json";
import { trackPageView } from "../../lib/analytics";

type AnalyticsTags = {
  ga4?: string;
  clarity?: string;
  cloudflare?: string;
  plausible?: { src?: string; domain?: string } | null;
};

type Gtag = (...args: unknown[]) => void;
type Clarity = ((...args: unknown[]) => void) & { q?: unknown[] };

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
    clarity?: Clarity;
    plausible?: (event: string | unknown[], options?: { props?: Record<string, unknown> }) => void;
  }
}

const configured = ((siteConfig as { analyticsTags?: AnalyticsTags }).analyticsTags ??
  {}) as AnalyticsTags;

const isProductionBuild = process.env.NEXT_PUBLIC_BUILD_ENV === "production";

const installed = new Set<string>();

function addScript(src: string, attributes: Record<string, string> = {}): void {
  if (installed.has(src)) return;
  installed.add(src);
  const script = document.createElement("script");
  script.async = true;
  script.src = src;
  script.defer = true;
  for (const [name, value] of Object.entries(attributes)) {
    script.setAttribute(name, value);
  }
  document.head.appendChild(script);
}

// GA4: dataLayer + a gtag function that queues, then gtag.js.
function installGa4(id: string): void {
  const w = window;
  w.dataLayer = w.dataLayer || [];
  w.gtag =
    w.gtag ||
    function gtag() {
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer!.push(arguments);
    };
  w.gtag("js", new Date());
  w.gtag("config", id);
  addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`);
}

// Clarity: its queueing stub, then the tag itself.
function installClarity(id: string): void {
  const w = window;
  w.clarity =
    w.clarity ||
    function clarity() {
      const queue = (w.clarity!.q = w.clarity!.q || []);
      // eslint-disable-next-line prefer-rest-params
      queue.push(arguments);
    };
  addScript(`https://www.clarity.ms/tag/${encodeURIComponent(id)}`);
}

// Cloudflare Web Analytics: the beacon, with the token in data-cf-beacon.
function installCloudflare(token: string): void {
  addScript("https://static.cloudflareinsights.com/beacon.min.js", {
    "data-cf-beacon": JSON.stringify({ token }),
  });
}

// Plausible: the script the owner's config names, with its domain.
function installPlausible(src: string, domain: string | undefined): void {
  addScript(src, domain ? { "data-domain": domain } : {});
}

function installTags(tags: AnalyticsTags): void {
  if (!isProductionBuild || typeof window === "undefined") return;
  if (tags.ga4) installGa4(tags.ga4);
  if (tags.clarity) installClarity(tags.clarity);
  if (tags.cloudflare) installCloudflare(tags.cloudflare);
  if (tags.plausible?.src) installPlausible(tags.plausible.src, tags.plausible.domain);
}

export function SiteAnalytics({ tags }: { tags?: AnalyticsTags | null }): null {
  const pathname = usePathname();
  const effective = tags ?? configured;
  // A stable signature so a fresh inline object from the page chrome does not
  // re-run the installer.
  const signature = useMemo(
    () =>
      JSON.stringify([
        effective.ga4 ?? "",
        effective.clarity ?? "",
        effective.cloudflare ?? "",
        effective.plausible?.src ?? "",
        effective.plausible?.domain ?? "",
      ]),
    [effective],
  );

  useEffect(() => {
    installTags(effective);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);

  useEffect(() => {
    trackPageView();
  }, [pathname]);

  return null;
}

export default SiteAnalytics;
