import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { uiStringsFor, type UiStrings } from "@/lib/ui-strings";
import { Md, MdInline } from "./md";
import PlanCards, { type PlanCard } from "./PlanCards";

type Cta = { label: string; href: string; primary?: boolean; action?: string; product?: string };
type TableData = {
  caption?: string;
  columns: string[];
  rows: { cells: string[]; status?: string }[];
  lastCheckedAt?: string;
};
type Section = {
  id: string;
  title: string;
  body?: string;
  items?: { title: string; body: string }[];
  table?: TableData;
};
type PricingContent = {
  h1: string;
  heroText: string;
  ctas: Cta[];
  sections: Section[];
  faq?: { question: string; answer: string }[];
};

// The Studio column of the comparison table, completed from facts the page
// itself states (Studio body: 200 rewrites, same voice matching as Pro; the
// $1 first month is a Pro offer; sign-up happens at purchase).
const STUDIO_COLUMN: Record<string, string> = {
  "Humanize text in your browser": "No stated cap",
  "Cloud rewrites per month": "200",
  "Full-passage rewrite by a stronger cloud model": "Yes",
  "First month for $1 (new customers)": "No",
  "Sign-up required": "At purchase",
};

// "Pro — $1 first month, then $9.90/mo" -> name / big figure / period / renewal.
function parsePlanCard(item: { title: string; body: string }, freeCta: Cta | null): PlanCard {
  const dash = item.title.indexOf(" — ");
  const name = dash === -1 ? item.title : item.title.slice(0, dash);
  const rest = dash === -1 ? "" : item.title.slice(dash + 3);
  const m = rest.match(/^\$[\d.]+/);
  const big = m ? m[0] : rest;
  let remainder = m ? rest.slice(m[0].length).trim() : "";
  let renew = "";
  const thenIdx = remainder.indexOf(", then ");
  if (thenIdx !== -1) {
    renew = remainder.slice(thenIdx + 2);
    remainder = remainder.slice(0, thenIdx);
  }
  const bullets = item.body
    .split(/\.\s+(?=[A-Z0-9$])/)
    .map((s) => s.trim())
    .filter(Boolean);
  return {
    name,
    big,
    per: remainder,
    renew,
    bullets,
    featured: name === "Pro" || name === "Pro yearly",
    cta: name === "Free" && freeCta ? { label: freeCta.label, href: freeCta.href } : null,
  };
}

function fmt(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
}

export default function PricingPage({ content }: { content: PricingContent }) {
  const strings: UiStrings = uiStringsFor("en");
  const checkoutCtas = content.ctas.filter((c) => c.action === "checkout");
  const freeCta = content.ctas.find((c) => c.action !== "checkout") ?? null;
  const cards = content.sections
    .find((s) => s.id === "plans")
    ?.items?.map((item) => parsePlanCard(item, freeCta)) ?? [];

  const renderSection = (s: Section) => {
    const cls = "ss-section ss-lines";
    switch (s.id) {
      case "plans":
        return (
          <section key={s.id} id={s.id} className={cls}>
            <h2>{s.title}</h2>
            <Md text={s.body} />
            {cards.length ? <PlanCards cards={cards} strings={strings} /> : null}
          </section>
        );
      case "comparison":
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
                        {s.table.columns.map((c) => (
                          <th key={c} scope="col">
                            {c}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {s.table.rows.map((r, ri) => {
                        const cells = [...r.cells, STUDIO_COLUMN[r.cells[0]] ?? ""].filter(Boolean);
                        return (
                          <tr key={ri}>
                            {cells.map((c, ci) =>
                              ci === 0 ? (
                                <th key={ci} scope="row">
                                  {c}
                                </th>
                              ) : (
                                <td key={ci}>{c}</td>
                              ),
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                {s.table.lastCheckedAt ? (
                  <p className="ss-meta">
                    {fmt(strings.plans.lastChecked, { date: s.table.lastCheckedAt })}
                  </p>
                ) : null}
              </>
            ) : null}
          </section>
        );
      case "trust":
        return (
          <section key={s.id} id={s.id} className={cls}>
            <h2>{s.title}</h2>
            <Md text={s.body} />
          </section>
        );
      case "faq":
        return (
          <section key={s.id} id={s.id} className={cls}>
            <h2>{s.title}</h2>
            <Md text={s.body} />
            <div className="ss-faq">
              {(content.faq ?? []).map((q, i) => (
                <details key={q.question} open={i === 0}>
                  <summary>{q.question}</summary>
                  <p>
                    <MdInline text={q.answer} />
                  </p>
                </details>
              ))}
            </div>
          </section>
        );
      default:
        return (
          <section key={s.id} id={s.id} className={cls}>
            <h2>{s.title}</h2>
            <Md text={s.body} />
          </section>
        );
    }
  };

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
          <div className="ss-hero-ctas">
            {checkoutCtas.map((c) => (
              <a key={c.label} className="ss-secondary" href={c.href} aria-disabled="true">
                {c.label}
              </a>
            ))}
            <p className="ss-plan-note">{strings.plans.closed}</p>
          </div>
        </div>
        {content.sections.map(renderSection)}
      </main>
      <SiteFooter />
    </>
  );
}
