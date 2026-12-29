// Home: the tool IS the page. Hero = H1 + checker; everything else answers the
// questions a first-time visitor asks, in the order they ask them, and the page
// ends back at the tool. Copy renders verbatim from content/home.json.
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import { PatternChecker } from "./PatternChecker";
import { Md, MdInline } from "./md";

type Step = { title: string; body: string };
type Item = { title: string; body: string; steps?: string[] };
type TableRow = { cells: string[]; recordKey?: string };
type Section = {
  id: string;
  title: string;
  body?: string;
  items?: Item[];
  steps?: Step[];
  facts?: string[];
  table?: { caption?: string; columns?: string[]; rows: TableRow[]; lastCheckedAt?: string };
};
type FaqEntry = { question: string; answer: string };
type HomeContent = {
  h1: string;
  heroText?: string;
  sections: Section[];
  faq?: FaqEntry[];
};

type PatternMeta = { name: string; fix: string };

function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));
}

function fmtDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(d);
}

// The approved first-tier table is the meta source for the checker: its rows
// carry recordKey ("pattern-<id>") plus the pattern name and the typical fix.
function patternMetaFromCopy(sections: Section[]): Record<string, PatternMeta> {
  const meta: Record<string, PatternMeta> = {};
  for (const s of sections) {
    if (!s.table) continue;
    for (const row of s.table.rows) {
      const id = row.recordKey?.replace(/^pattern-/, "");
      if (id && row.cells.length >= 3) meta[id] = { name: row.cells[0], fix: row.cells[2] };
    }
  }
  return meta;
}

function SectionItems({ items }: { items: Item[] }) {
  return (
    <div className="ss-items">
      {items.map((i) => (
        <div className="ss-item" key={i.title}>
          <h3>{i.title}</h3>
          <Md text={i.body} />
        </div>
      ))}
    </div>
  );
}

function renderSection(s: Section, strings: ReturnType<typeof uiStringsFor>) {
  const cls = "ss-section ss-lines";
  switch (s.id) {
    case "tool":
      return (
        <section key={s.id} className={cls}>
          <h2>{s.title}</h2>
          <Md text={s.body} />
          {s.items?.length ? <SectionItems items={s.items} /> : null}
        </section>
      );
    case "how-it-works":
      return (
        <section key={s.id} id={s.id} className={cls}>
          <div className="ss-cols steps-col">
            <div>
              <h2>{s.title}</h2>
              {s.body ? <p className="ss-lede"><MdInline text={s.body} /></p> : null}
              <ol className="steps">
                {(s.steps ?? []).map((st) => (
                  <li key={st.title}>
                    <div>
                      <h3>{st.title}</h3>
                      <Md text={st.body} />
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <figure className="ss-media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/marked-up-draft.png"
                width={867}
                height={1300}
                loading="lazy"
                alt="A writer's hand making red-pen corrections on a printed page of text"
              />
              <figcaption>
                Editing for the human voice is done line by line, the way an editor marks a page. Photo: Ron Lach via
                Pexels.
              </figcaption>
            </figure>
          </div>
        </section>
      );
    case "patterns-summary":
      return (
        <section key={s.id} id={s.id} className={cls}>
          <h2>{s.title}</h2>
          <Md text={s.body} />
          {s.table ? (
            <>
              <div className="ss-table-wrap ss-scroll">
                <table className="ss-table">
                  {s.table.caption ? <caption>{s.table.caption}</caption> : null}
                  <thead>
                    <tr>
                      {(s.table.columns ?? []).map((c) => (
                        <th key={c} scope="col">
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {s.table.rows.map((r, ri) => (
                      <tr key={ri}>
                        {r.cells.map((c, ci) =>
                          ci === 0 ? (
                            <th key={ci} scope="row">
                              {c}
                            </th>
                          ) : (
                            <td key={ci}>{c}</td>
                          ),
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {s.table.lastCheckedAt ? (
                <p className="ss-meta">{fmt(strings.tableLastChecked, { date: fmtDate(s.table.lastCheckedAt) })}</p>
              ) : null}
            </>
          ) : null}
          {s.items?.length ? (
            <div className="ss-alert">
              {s.items.map((i) => (
                <p key={i.title}>
                  <strong>{i.title}.</strong> <MdInline text={i.body} />
                </p>
              ))}
            </div>
          ) : null}
        </section>
      );
    case "example":
      return (
        <section key={s.id} id={s.id} className={cls}>
          <h2>{s.title}</h2>
          <Md text={s.body} />
          <div className="ss-table-wrap ss-scroll">
            <table className="ss-table">
              <tbody>
                {(s.items ?? []).map((i) => (
                  <tr key={i.title}>
                    <th scope="row">{i.title}</th>
                    <td>
                      <MdInline text={i.body} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      );
    case "what-is-a-skill":
      return (
        <section key={s.id} id={s.id} className={cls}>
          <h2>{s.title}</h2>
          <Md text={s.body} />
          {s.facts?.length ? (
            <ul className="ss-points">
              {s.facts.map((f) => (
                <li key={f.slice(0, 40)}>
                  <MdInline text={f} />
                </li>
              ))}
            </ul>
          ) : null}
          {s.items?.length ? (
            <div className="ss-cols">
              {s.items.map((i) => (
                <figure className="ss-media" key={i.title}>
                  {i.steps?.length ? (
                    <ol className="steps">
                      {i.steps.map((st) => (
                        <li key={st}>{st}</li>
                      ))}
                    </ol>
                  ) : null}
                  <figcaption>
                    <h3>{i.title}</h3>
                    <Md text={i.body} />
                  </figcaption>
                </figure>
              ))}
            </div>
          ) : null}
        </section>
      );
    case "limitations":
      return (
        <section key={s.id} id={s.id} className={cls}>
          <h2>{s.title}</h2>
          {s.body ? <p className="ss-lede"><MdInline text={s.body} /></p> : null}
          <div className="ss-alert">
            {(s.items ?? []).map((i) => (
              <p key={i.title}>
                <strong>{i.title}.</strong> <MdInline text={i.body} />
              </p>
            ))}
          </div>
        </section>
      );
    case "start":
      return (
        <section key={s.id} id={s.id} className={cls}>
          <div className="ss-actions-band">
            <h2>{s.title}</h2>
            <Md text={s.body} />
            <a className="ss-closing" href="#tool">
              Check your draft now
            </a>
          </div>
        </section>
      );
    default:
      return (
        <section key={s.id} id={s.id} className={cls}>
          <h2>{s.title}</h2>
          <Md text={s.body} />
          {s.items?.length ? <SectionItems items={s.items} /> : null}
        </section>
      );
  }
}

export default function HomePage({ content }: { content: HomeContent }) {
  const strings = uiStringsFor("en");
  const patternMeta = patternMetaFromCopy(content.sections);
  return (
    <>
      <a className="ss-skip" href="#main">
        {strings.skip}
      </a>
      <SiteHeader />
      <main id="main">
        <section className="ss-hero ss-lines">
          <div className="ss-hero-head">
            <h1>{content.h1}</h1>
          </div>
          <div className="ss-hero-tool">
            <PatternChecker strings={strings} patternMeta={patternMeta} pricingHref="/pricing/" />
          </div>
          <div className="ss-hero-intro">
            <Md text={content.heroText} />
          </div>
        </section>
        {content.sections.map((s) => renderSection(s, strings))}
        {content.faq?.length ? (
          <section className="ss-section ss-lines" aria-labelledby="faq-heading">
            <h2 id="faq-heading">{strings.faqTitle}</h2>
            <div className="ss-faq">
              {content.faq.map((f) => (
                <details key={f.question}>
                  <summary>{f.question}</summary>
                  <p>
                    <MdInline text={f.answer} />
                  </p>
                </details>
              ))}
            </div>
          </section>
        ) : null}
      </main>
      <SiteFooter />
    </>
  );
}
