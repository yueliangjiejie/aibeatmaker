import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { uiStringsFor, formatMessage } from "../../lib/ui-strings";
import type { PageContent } from "../../lib/content";
import type { Route, SiteConfig } from "../../lib/site-config";
import CheckoutNote from "./CheckoutNote";

/** "Creator — $9 per month · Most popular" → name, big figure, unit and the
 * recommended mark, keeping every approved word on the card. */
function splitPlanTitle(title: string): { name: string; figure: string; unit: string; badge: string } {
  const dashAt = title.indexOf(" — ");
  const name = dashAt >= 0 ? title.slice(0, dashAt) : title;
  const rest = dashAt >= 0 ? title.slice(dashAt + 3) : "";
  const dotAt = rest.indexOf(" · ");
  const price = dotAt >= 0 ? rest.slice(0, dotAt) : rest;
  const badge = dotAt >= 0 ? rest.slice(dotAt + 3) : "";
  const spaceAt = price.indexOf(" ");
  const figure = spaceAt >= 0 ? price.slice(0, spaceAt) : price;
  const unit = spaceAt >= 0 ? price.slice(spaceAt + 1) : "";
  return { name, figure, unit, badge };
}

function shortDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/** The pricing page: two plans side by side, one comparison table, the
 * quiet links and the questions a buyer asks before subscribing. */
export default function PricingPage({ route, content, config }: { route: Route; content: PageContent; config: SiteConfig }) {
  const strings = uiStringsFor(config.language || "en");
  const freeCta = content.ctas.find((cta) => cta.href === "/");
  const quietCtas = content.ctas.filter((cta) => cta.href !== "/");
  return (
    <>
      <SiteHeader config={config} currentPath={route.path} strings={strings} />
      <main id="main" className="site-container page-main">
        <div className="page-head">
          <h1>{content.h1}</h1>
          {content.heroText ? <p className="lead">{content.heroText}</p> : null}
        </div>
        <CheckoutNote strings={strings} />
        {content.sections.map((section) => {
          if (section.id === "plans" && section.items) {
            return (
              <section className="plan-section" key={section.id}>
                <div className="plan-grid">
                  {section.items.map((item, index) => {
                    const plan = splitPlanTitle(item.title);
                    const creator = index === 1;
                    return (
                      <article className={creator ? "plan-card plan-card--creator" : "plan-card"} key={item.title}>
                        {plan.badge ? <p className="plan-badge">{plan.badge}</p> : null}
                        <h2 className="plan-name">{plan.name}</h2>
                        <p className="plan-price">
                          <span className="plan-figure">{plan.figure}</span>
                          {plan.unit ? <span className="plan-unit">{plan.unit}</span> : null}
                        </p>
                        <p className="plan-body">{item.body}</p>
                        <div className="plan-cta">
                          {creator ? (
                            <a
                              className="btn btn-primary"
                              href="/api/pay/checkout?plan=creator"
                              data-shipsite-checkout
                              data-product="creator"
                            >
                              {strings.pricingCheckoutCreator}
                            </a>
                          ) : freeCta ? (
                            <a className="btn btn-secondary" href={freeCta.href}>
                              {freeCta.label}
                            </a>
                          ) : null}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          }
          if (section.table) {
            const table = section.table;
            return (
              <section className="compare-section" key={section.id}>
                <h2>{section.title}</h2>
                {section.body ? <p>{section.body}</p> : null}
                <div className="compare-wrap">
                  <table className="compare-table">
                    <caption>{table.caption}</caption>
                    <thead>
                      <tr>
                        {table.columns.map((column, i) => (
                          <th scope="col" key={i}>
                            {column}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {table.rows.map((row) => (
                        <tr key={row.recordKey ?? row.cells[0]}>
                          {row.cells.map((cell, i) =>
                            i === 0 ? (
                              <th scope="row" key={i}>
                                {cell}
                              </th>
                            ) : (
                              <td key={i}>{cell}</td>
                            ),
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {table.lastCheckedAt ? (
                  <p className="facts-checked">
                    <time dateTime={table.lastCheckedAt}>
                      {formatMessage(strings.factsChecked, { date: shortDate(table.lastCheckedAt) })}
                    </time>
                  </p>
                ) : null}
              </section>
            );
          }
          if (section.id === "trust") {
            return (
              <section className="trust-band" key={section.id}>
                <p className="trust-line">{section.body}</p>
                <p className="quiet-links">
                  {quietCtas.map((cta) => (
                    <a className="quiet-link" key={cta.href} href={cta.href}>
                      {cta.label}
                    </a>
                  ))}
                </p>
              </section>
            );
          }
          return (
            <section className="reading-section" key={section.id}>
              <h2>{section.title}</h2>
              {section.body ? <p>{section.body}</p> : null}
              {(section.items ?? []).map((item) => (
                <div className="reading-item" key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
              ))}
            </section>
          );
        })}
        <section className="faq-section">
          <h2>{strings.faqHeading}</h2>
          {(content.faq ?? []).map((entry) => (
            <details className="faq-item" key={entry.question}>
              <summary>{entry.question}</summary>
              <p>{entry.answer}</p>
            </details>
          ))}
        </section>
      </main>
      <SiteFooter config={config} strings={strings} />
    </>
  );
}
