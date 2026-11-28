import type { SiteConfig } from "../../lib/site-config";
import type { UiStrings } from "../../lib/ui-strings";

type NavItem = { label: string; href: string };
type FooterGroup = { title: string; links: NavItem[] };

function normalized(path: string): string {
  if (!path || path === "/") return "/";
  return path.replace(/\/+$/, "") || "/";
}

/** The slim petrol header: wordmark left, grouped links, one action right. */
export function SiteHeader({
  config,
  currentPath,
  strings,
}: {
  config: SiteConfig;
  currentPath: string;
  strings: UiStrings;
}) {
  const nav = (config.nav ?? []) as NavItem[];
  const logo = config.brandLogo ?? "/brand/logo.svg";
  const here = normalized(currentPath);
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

/** The footer: brand + tagline, the config's link groups, the smallprint. */
export function SiteFooter({ config, strings }: { config: SiteConfig; strings: UiStrings }) {
  const groups = (config.footerGroups ?? []) as FooterGroup[];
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
      </div>
    </footer>
  );
}
