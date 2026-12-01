import type { Metadata } from "next";
import { RichBody } from "@/components/native/RichBody";
import { recipeStyles } from "@/components/native/recipe-styles";
import { staticAssetHref } from "@/lib/static-assets";
import guideContent from "@/content/blog/how-to-beat-making-for-parents.json";

// A standalone static route for the parent-facing guide, deliberately not part
// of the catch-all route and not a change to the shared layout: the words live
// in content/blog/how-to-beat-making-for-parents.json and this file only renders
// them. Like app/not-found.tsx it renders the whole document itself, because the
// root layout returns `children` untouched and every authored route carries its
// own <html>/<head>. No client state, no third-party script.

type GuideStep = { title: string; body: string };
type GuideQuestion = { question: string; answer: string };
type GuideSection = {
  id: string;
  heading: string;
  paragraphs: string[];
  steps: GuideStep[];
  faq: GuideQuestion[];
};
type GuideContent = {
  title: string;
  description: string;
  h1: string;
  intro: string;
  sections: GuideSection[];
  cta: { label: string; href: string };
};

const guide: GuideContent = guideContent;
const CANONICAL_PATH = "/blog/how-to-beat-making-for-parents/";

export const metadata: Metadata = {
  title: guide.title,
  description: guide.description,
  // Route contracts and canonical URLs are normalized to a trailing slash by
  // the engine, so the canonical is the same public path the export writes.
  alternates: { canonical: CANONICAL_PATH },
  robots: { index: true, follow: true },
};

export default function HowToBeatMakingForParentsPage() {
  const recipeStylesHref = staticAssetHref(recipeStyles);
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{guide.title}</title>
        <meta name="description" content={guide.description} />
        <link rel="canonical" href={CANONICAL_PATH} />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        {/* The page's look is the site's: the same cached recipe sheet the
            authored routes link, and the globals.css import from the layout
            lands beside it. */}
        {recipeStyles ? (
          recipeStylesHref ? (
            <link rel="stylesheet" href={recipeStylesHref} />
          ) : (
            <style data-shipsite-sheet="recipe" dangerouslySetInnerHTML={{ __html: recipeStyles }} />
          )
        ) : null}
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to the guide
        </a>
        <header className="site-header">
          <div className="site-container header-inner">
            <a className="brand" href="/">
              Beatmaker
            </a>
            <span className="header-cta">
              <a className="btn btn-primary" href="/">
                Open the free beat maker
              </a>
            </span>
          </div>
        </header>
        <main id="main" className="site-container page-main">
          <div className="page-head">
            <h1>{guide.h1}</h1>
            <p className="lead">{guide.intro}</p>
          </div>
          <div className="reading">
            {guide.sections.map((section) => (
              <section key={section.id} id={section.id}>
                <h2>{section.heading}</h2>
                {section.paragraphs.length > 0 ? (
                  <div className="prose">
                    {section.paragraphs.map((paragraph, index) => (
                      <RichBody key={`${section.id}-p${index}`} text={paragraph} />
                    ))}
                  </div>
                ) : null}
                {section.steps.length > 0 ? (
                  <ol className="step-list">
                    {section.steps.map((step, index) => (
                      <li key={step.title}>
                        <span className="step-n">{index + 1}</span>
                        <div>
                          <h3>{step.title}</h3>
                          <RichBody text={step.body} />
                        </div>
                      </li>
                    ))}
                  </ol>
                ) : null}
                {section.faq.length > 0 ? (
                  <div className="faq-list">
                    {section.faq.map((item) => (
                      <details key={item.question}>
                        <summary>{item.question}</summary>
                        <RichBody text={item.answer} />
                      </details>
                    ))}
                  </div>
                ) : null}
              </section>
            ))}
          </div>
          <div className="tool-link-row">
            <a className="btn btn-primary" href={guide.cta.href}>
              {guide.cta.label}
            </a>
            <p>The drum kits, the 16-step grid and the 4-beat loop are free on the home page, no sign up.</p>
          </div>
        </main>
      </body>
    </html>
  );
}
