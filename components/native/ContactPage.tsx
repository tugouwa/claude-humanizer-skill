import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { uiStringsFor, type UiStrings } from "@/lib/ui-strings";
import { Md, MdInline } from "./md";
import ContactForm from "./ContactForm";

type Section = {
  id: string;
  title: string;
  body?: string;
  items?: { title: string; body: string }[];
};
type ContactContent = {
  h1: string;
  heroText: string;
  sections: Section[];
};

// Composition: the form carries the page, and the "what to write about"
// guidance sits beside it (sticky on desktop, under the form on a phone).
// The remaining sections follow the form in the copy's order.
export default function ContactPage({ content }: { content: ContactContent }) {
  const strings: UiStrings = uiStringsFor("en");
  const whatToWrite = content.sections.find((s) => s.id === "what-to-write");
  const rest = content.sections.filter((s) => s.id !== "what-to-write");

  const renderSection = (s: Section) => (
    <section key={s.id} id={s.id} className="ss-section ss-lines">
      <h2>{s.title}</h2>
      <Md text={s.body} />
    </section>
  );

  return (
    <>
      <a className="ss-skip" href="#main">
        {strings.skip}
      </a>
      <SiteHeader />
      <main id="main">
        <div className="ss-page-head">
          <h1>{content.h1}</h1>
          <p className="ss-lede"><MdInline text={content.heroText} /></p>
        </div>
        <div className="ss-page-body ss-cols ss-cols--contact">
          <ContactForm strings={strings} />
          <div className="ss-aside-sticky" id="what-to-write">
            {whatToWrite ? (
              <aside className="ss-aside">
                <h3>{whatToWrite.title}</h3>
                {whatToWrite.body ? <p><MdInline text={whatToWrite.body} /></p> : null}
                {(whatToWrite.items ?? []).map((i) => (
                  <div key={i.title} className="ss-aside-item">
                    <h3>{i.title}</h3>
                    <p>
                      <MdInline text={i.body} />
                    </p>
                  </div>
                ))}
              </aside>
            ) : null}
          </div>
        </div>
        {rest.map(renderSection)}
      </main>
      <SiteFooter />
    </>
  );
}
