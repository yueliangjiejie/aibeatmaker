"use client";

// The site's own analytics wiring (owner-accounts.md 94-118). The site posts
// every event to its own Worker from lib/analytics.ts; this component adds the
// mirror the owner asked for — the tags whose ids sit in
// lib/site-config.json under analyticsTags — and only in a production build:
// a preview never carries a third-party tag. The scripts are created with
// ordinary DOM code, because the site's source holds no markup for a script.

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import type { SiteConfig } from "../../lib/site-config";
import { trackPageView } from "../../lib/analytics";

type Tags = NonNullable<SiteConfig["analyticsTags"]>;

const attached = new Set<string>();

function appendScript(attributes: Record<string, string>, text?: string): void {
  if (typeof document === "undefined") return;
  const key = attributes.src ?? attributes.id ?? "";
  if (key !== "") {
    if (attached.has(key)) return;
    attached.add(key);
  }
  const element = document.createElement("script");
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  if (text) element.textContent = text;
  document.head.appendChild(element);
}

function loadTags(tags: Tags | null | undefined): void {
  if (!tags) return;

  if (tags.ga4) {
    const id = encodeURIComponent(tags.ga4);
    appendScript({ async: "true", src: `https://www.googletagmanager.com/gtag/js?id=${id}` });
    appendScript(
      { id: "gtag-config" },
      [
        "window.dataLayer = window.dataLayer || [];",
        "function gtag(){window.dataLayer.push(arguments);}",
        "gtag('js', new Date());",
        `gtag('config', '${tags.ga4}');`,
      ].join("\n"),
    );
  }

  if (tags.plausible?.src) {
    const attributes: Record<string, string> = { defer: "true", src: tags.plausible.src };
    if (tags.plausible.domain) attributes["data-domain"] = tags.plausible.domain;
    appendScript(attributes);
  }

  if (tags.clarity) {
    // Clarity's own snippet points the tag at https://www.clarity.ms/tag/<id>;
    // the queue bootstrap lets calls made before the tag loads through.
    appendScript(
      { id: "clarity-boot" },
      `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window, document, "clarity", "script", "${tags.clarity}");`,
    );
  }

  if (tags.cloudflare) {
    appendScript({
      defer: "true",
      src: "https://static.cloudflareinsights.com/beacon.min.js",
      "data-cf-beacon": JSON.stringify({ token: tags.cloudflare }),
    });
  }
}

export function SiteAnalytics({ tags }: { tags?: Tags | null }) {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    loadTags(tags);
  }, [tags]);

  useEffect(() => {
    const path = pathname ?? (typeof window !== "undefined" ? window.location.pathname : "/");
    if (lastPath.current === path) return;
    lastPath.current = path;
    trackPageView();
  }, [pathname]);

  return null;
}
