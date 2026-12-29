// Shared renderer for the legal pages (privacy, terms, cookies, refund).
// They are placeholder-style prose pages: the site's chrome around a calm,
// readable document set in the design's type system. Each legal route has its
// own page component that renders this one.
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { Md } from "./md";

export type LegalSection = {
  id: string;
  title: string;
  body?: string;
  items?: { title: string; body: string }[];
};

export type LegalContent = {
  title?: string;
  h1?: string;
  heroText?: string;
  sections: LegalSection[];
};

export function LegalDoc({ content }: { content: LegalContent }) {
  const h1 = content.h1 ?? (content.title ?? "").replace(/ — Claude Humanizer Skill$/, "");
  return (
    <>
      <div className="ss-page-head">
        <h1>{h1}</h1>
        {content.heroText ? <Md text={content.heroText} className="ss-lede" /> : null}
      </div>
      <div className="ss-page-body">
        <div className="ss-prose">
          {content.sections.map((section) => (
            <section key={section.id}>
              <h2>{section.title}</h2>
              {section.body ? <Md text={section.body} /> : null}
              {section.items && section.items.length > 0 ? (
                <ul>
                  {section.items.map((item) => (
                    <li key={item.title}>
                      <strong>{item.title}.</strong> <Md text={item.body} />
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
