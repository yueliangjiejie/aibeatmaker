"use client";

import { usePathname } from "next/navigation";
import type { SiteConfig } from "../../lib/site-config";
import type { UiStrings } from "../../lib/ui-strings";

function normalized(path: string): string {
  if (!path || path === "/") return "/";
  return path.replace(/\/+$/, "") || "/";
}

/** The slim petrol header: wordmark left, grouped links, one action right.
 * A client component so the active link follows the live pathname — no page
 * needs to pass the current path for aria-current to be right. `currentPath`
 * stays accepted as an optional fallback (a caller that already knows its
 * path may pass it; it is used only where the router gives none). */
export function SiteHeader({
  config,
  strings,
  currentPath,
}: {
  config: SiteConfig;
  strings: UiStrings;
  currentPath?: string;
}) {
  const pathname = usePathname() ?? currentPath ?? "/";
  const nav = config.nav ?? [];
  const logo = config.brandLogo ?? "/brand/logo.svg";
  const here = normalized(pathname);
  return (
    <header className="site-header">
      <div className="site-container header-inner">
        <a className="brand" href="/">
          <img src={logo} alt="" width={30} height={30} />
          {strings.siteName}
        </a>
        <nav className="nav-links" aria-label="Main">
          {nav.map((item) => (
            <a
              key={item.href}
              className="nav-link"
              href={item.href}
              aria-current={normalized(item.href) === here ? "page" : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <span className="header-cta">
          <a className="btn btn-primary" href="/#beatmaker-deck">
            {strings.headerCta}
          </a>
        </span>
      </div>
    </header>
  );
}

/** "2026-11-28" -> "28 November 2026", without a locale that could differ
 * between the server that prerenders the page and the browser that hydrates it. */
function readableDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  const month = match ? months[Number(match[2]) - 1] : undefined;
  if (!match || !month) return iso;
  return `${Number(match[3])} ${month} ${match[1]}`;
}

/** The footer: brand + tagline, the config's link groups, the smallprint, and
 * the page's last-updated marker when its route carries one. */
export function SiteFooter({
  config,
  strings,
  lastModified,
}: {
  config: SiteConfig;
  strings: UiStrings;
  lastModified?: string;
}) {
  const groups = config.footerGroups ?? [];
  const logo = config.brandLogo ?? "/brand/logo.svg";
  return (
    <footer className="site-footer">
      <div className="site-container">
        <div className="footer-grid">
          <div className="footer-brand">
            <a className="brand" href="/">
              <img src={logo} alt="" width={26} height={26} />
              {strings.siteName}
            </a>
            <p className="footer-tagline">{strings.footerTagline}</p>
          </div>
          {groups.map((group) => (
            <div className="footer-group" key={group.title}>
              <h2>{group.title}</h2>
              <ul>
                {group.links.map((item) => (
                  <li key={item.href}>
                    <a className="footer-link" href={item.href}>
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        {config.footerNote ? <p className="footer-note">{config.footerNote}</p> : null}
        {lastModified ? (
          <p className="footer-updated">
            Last updated{" "}
            <time dateTime={lastModified}>{readableDate(lastModified)}</time>
          </p>
        ) : null}
      </div>
    </footer>
  );
}
