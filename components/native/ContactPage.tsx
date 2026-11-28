import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { RichBody as Body } from "./RichBody";
import ContactForm from "./ContactForm";
import { uiStringsFor } from "../../lib/ui-strings";
import type { PageContent, PageSection } from "../../lib/content";
import type { Route, SiteConfig } from "../../lib/site-config";

type ItemLike = { title?: string; body?: string };


export default function ContactPage({ route, content, config }: { route: Route; content: PageContent; config: SiteConfig }) {
  const strings = uiStringsFor(config.language || "en");

  return (
    <>
      <a className="skip-link" href="#main">
        {strings.skipLink}
      </a>
      <SiteHeader config={config} currentPath={route.path} strings={strings} />
      <main id="main" className="site-container">
        <div className="page-head">
          <h1>{content.h1}</h1>
          <p className="lead">{content.heroText}</p>
          <div className="ctas-row">
            {content.ctas.map((cta) => (
              <a key={cta.href} className="quiet-link" href={cta.href}>
                {cta.label}
              </a>
            ))}
          </div>
        </div>

        <div className="contact-grid">
          <div className="panel contact-panel">
            <h2>{strings.contactFormHeading}</h2>
            <ContactForm strings={strings} action="/api/_site/contact" />
          </div>
          <div className="contact-guide">
            {content.sections.map((section: PageSection) => (
              <section key={section.id} aria-labelledby={`h-${section.id}`}>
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
          </div>
        </div>
      </main>
      <SiteFooter config={config} strings={strings} />
    </>
  );
}
