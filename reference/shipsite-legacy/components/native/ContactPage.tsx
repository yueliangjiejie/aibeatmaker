import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { RichBody as Body } from "./RichBody";
import ContactForm from "./ContactForm";
import { uiStringsFor } from "../../lib/ui-strings";
import type { PageContent, PageSection } from "../../lib/content";
import type { Route, SiteConfig } from "../../lib/site-config";

type ItemLike = { title?: string; body?: string };


export default function ContactPage({ content, config, route }: { route: Route; content: PageContent; config: SiteConfig }) {
  const strings = uiStringsFor(config.language || "en");

  return (
    <>
      <a className="skip-link" href="#main">
        {strings.skipLink}
      </a>
      <SiteHeader config={config} strings={strings} />
      <main id="main" className="site-container">
        <div className="page-head">
          <h1>{content.h1}</h1>
          <p className="lead">{content.heroText}</p>
        </div>

        <div className="contact-grid">
          <div className="panel contact-panel">
            <h2>{strings.contactFormHeading}</h2>
            <ContactForm strings={strings} action="/api/_site/contact" />
          </div>
          <article className="contact-guide">
            {content.sections.map((section: PageSection) => (
              <section id={section.id} key={section.id} aria-labelledby={`h-${section.id}`}>
                <h2 id={`h-${section.id}`}>{section.title}</h2>
                <div className="prose">
                  <Body text={section.body} />
                </div>
                {section.items && section.items.length > 0 ? (
                  <ul className="contact-items">
                    {(section.items as ItemLike[]).map((item, i) => (
                      <li key={i}>
                        {item.title ? <strong>{item.title}</strong> : null}
                        {item.body ? <p>{item.body}</p> : null}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </article>
        </div>
        <div className="tool-link-row">
          {content.ctas.map((cta) => (
            <a className="quiet-link" key={cta.href} href={cta.href}>
              {cta.label}
            </a>
          ))}
        </div>
      </main>
      <SiteFooter config={config} strings={strings} lastModified={route.lastModified} />
    </>
  );
}
