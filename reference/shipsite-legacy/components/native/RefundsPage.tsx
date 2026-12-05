import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { RichBody as Body } from "./RichBody";
import { uiStringsFor } from "../../lib/ui-strings";
import type { PageContent } from "../../lib/content";
import type { Route, SiteConfig } from "../../lib/site-config";


export default function RefundsPage({ content, config, route }: { route: Route; content: PageContent; config: SiteConfig }) {
  const strings = uiStringsFor(config.language || "en");
  const schema = content.schema as { dateModified?: string } | undefined;
  const updated = schema?.dateModified;
  return (
    <>
      <SiteHeader config={config} strings={strings} />
      <main id="main" className="site-container page-main">
        <div className="page-head">
          <h1>{content.h1}</h1>
          <p className="lead">{content.heroText}</p>
          {updated ? (
            <p className="page-date">
              Last updated{" "}
              <time dateTime={updated}>{new Date(`${updated}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</time>
            </p>
          ) : null}
          {content.ctas.length > 0 ? (
            <p className="ctas-row">
              {content.ctas.map((c) => (
                <a key={c.href} className="quiet-link" href={c.href}>
                  {c.label}
                </a>
              ))}
            </p>
          ) : null}
        </div>
        <article className="reading legal-body">
          {content.sections.map((section) => (
            <section id={section.id} key={section.id}>
              <h2>{section.title}</h2>
              <Body text={section.body} />
              {section.items && section.items.length > 0 ? (
                <ul className="item-list">
                  {section.items.map((it) => (
                    <li key={it.title}>
                      <strong>{it.title}</strong>
                      <p>{it.body}</p>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </article>
      </main>
      <SiteFooter config={config} strings={strings} lastModified={route.lastModified} />
    </>
  );
}
