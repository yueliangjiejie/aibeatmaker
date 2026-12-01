import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { RichBody as Body } from "./RichBody";
import BeatDeck from "./BeatDeck";
import { FREE_KITS, SOUND_COUNT } from "../../lib/beat/kits";
import PatternPresets from "./PatternPresets";
import { uiStringsFor } from "../../lib/ui-strings";
import { imageDerivatives } from "../../lib/images";
import type { PageContent, PageSection } from "../../lib/content";
import type { Route, SiteConfig } from "../../lib/site-config";

type StepLike = { title?: string; body?: string } | string;
type ItemLike = { title?: string; body?: string };

/** The hero's "Build a starter beat" link is the funnel's entry point; the deck
 * watches presses on anything carrying this marker. */
const BUILD_CTA = /build a starter beat/i;
function funnelCta(label?: string): string | undefined {
  return label && BUILD_CTA.test(label) ? "build-starter-beat" : undefined;
}

function Photo({ src, alt, caption }: { src: string; alt: string; caption?: string }) {
  const d = imageDerivatives(src);
  if (!d) {
    return (
      <figure className="photo">
        <img src={src} alt={alt} loading="lazy" />
        {caption ? <figcaption>{caption}</figcaption> : null}
      </figure>
    );
  }
  return (
    <figure className="photo">
      <picture>
        {d.sources.map((s) => (
          <source key={s.type} type={s.type} srcSet={s.srcSet} />
        ))}
        <img src={src} alt={alt} width={d.width} height={d.height} loading="lazy" />
      </picture>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}


/** The one page that carries the tool. First screen: headline, the approved
 * lede and the deck; everything below supports the job the deck started. */
export default function HomePage({ content, config }: { route: Route; content: PageContent; config: SiteConfig }) {
  const strings = uiStringsFor(config.language || "en");
  const ctaPrimary = content.ctas[0];
  const ctaCreator = content.ctas[1];
  const smallCtas = content.ctas.slice(2);

  return (
    <>
      <a className="skip-link" href="#beatmaker-deck">
        {strings.skipLink}
      </a>
      <SiteHeader config={config} strings={strings} />
      <main id="main">
        <section className="site-container hero-row" aria-labelledby="page-h1">
          <div className="hero-copy">
            <h1 id="page-h1">{content.h1}</h1>
            <div className="hero-rest">
              <p className="lead">{content.heroText}</p>
              <div className="hero-links">
                {ctaPrimary ? (
                  <a className="quiet-link" href={ctaPrimary.href} data-funnel-cta={funnelCta(ctaPrimary.label)}>
                    {ctaPrimary.label}
                  </a>
                ) : null}
                {ctaCreator ? (
                  <a className="quiet-link" href={ctaCreator.href} data-funnel-cta={funnelCta(ctaCreator.label)}>
                    {ctaCreator.label}
                  </a>
                ) : null}
              </div>
            </div>
          </div>
          <div className="hero-tool">
            <BeatDeck strings={strings} />
          </div>
        </section>

        {content.sections.map((section: PageSection) => {
          if (section.id === "how-it-works") {
            const steps = (section.steps ?? []) as StepLike[];
            return (
              <section id={section.id} className="site-container section" key={section.id} aria-labelledby={`h-${section.id}`}>
                <div className="split">
                  <div>
                    <h2 id={`h-${section.id}`}>{section.title}</h2>
                    <div className="prose">
                      <Body text={section.body} />
                    </div>
                    <ol className="step-list">
                      {steps.map((st, i) => {
                        const s = typeof st === "string" ? { body: st } : st;
                        return (
                          <li key={i}>
                            <span className="step-n" aria-hidden="true">
                              {i + 1}
                            </span>
                            <div>
                              {s.title ? <strong className="step-title">{s.title}</strong> : null}
                              {s.body ? <p>{s.body}</p> : null}
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                  <Photo
                    src="/images/studio-night.jpg"
                    alt="A home studio at night, lit by screens and a mixing desk"
                  />
                </div>
              </section>
            );
          }
          if (section.id === "drum-patterns") {
            const items = (section.items ?? []) as ItemLike[];
            return (
              <section id={section.id} className="section-band" key={section.id} aria-labelledby={`h-${section.id}`}>
                <div className="site-container">
                  <div className="split">
                    <div>
                      <h2 id={`h-${section.id}`}>{section.title}</h2>
                      <div className="prose">
                        <Body text={section.body} />
                      </div>
                      <PatternPresets items={section.items ?? []} strings={strings} />
                    </div>
                    <Photo src="/images/drum-hands.jpg" alt="Hands playing a drum kit" />
                  </div>
                </div>
              </section>
            );
          }
          if (section.id === "kits-and-license") {
            return (
              <section id={section.id} className="site-container section" key={section.id} aria-labelledby={`h-${section.id}`}>
                <div className="split">
                  <div>
                    <h2 id={`h-${section.id}`}>{section.title}</h2>
                    <div className="prose">
                      <Body text={section.body} />
                    </div>
                    <p className="fine-links">
                      {smallCtas.map((cta, i) => (
                        <span key={cta.href}>
                          <a className="quiet-link" href={cta.href} data-funnel-cta={funnelCta(cta.label)}>
                            {cta.label}
                          </a>
                          {i < smallCtas.length - 1 ? <span className="link-sep">, </span> : null}
                        </span>
                      ))}
                    </p>
                    <ul className="kit-list">
                      {FREE_KITS.map((k) => (
                        <li key={k.id}>
                          <span>{k.name}</span>
                          <span className="kit-count">{SOUND_COUNT} sounds</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Photo src="/images/monitors-desk.jpg" alt="Studio monitor speakers on a desk" />
                </div>
              </section>
            );
          }
          return (
            <section id={section.id} className="site-container section" key={section.id} aria-labelledby={`h-${section.id}`}>
              <div className="reading">
                <h2 id={`h-${section.id}`}>{section.title}</h2>
                <div className="prose">
                  <Body text={section.body} />
                </div>
              </div>
            </section>
          );
        })}

        {content.faq && content.faq.length > 0 ? (
          <section className="site-container section" aria-labelledby="home-faq">
            <div className="faq-wrap">
              <h2 id="home-faq">{strings.faqHeading}</h2>
              <div className="faq-list">
                {content.faq.map((f, i) => (
                  <details className="faq-item" key={i}>
                    <summary>{f.question}</summary>
                    <p>{f.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        ) : null}
      </main>
      <SiteFooter config={config} strings={strings} />
    </>
  );
}
