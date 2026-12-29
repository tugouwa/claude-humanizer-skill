"use client";

import { useState } from "react";
import type { UiStrings } from "@/lib/ui-strings";

export type PlanCard = {
  name: string;
  big: string;
  per: string;
  renew: string;
  bullets: string[];
  featured: boolean;
  cta: { label: string; href: string } | null;
};

// Billing toggle + plan cards. The shared Free plan renders once; the toggle
// switches which billing period's cards show. Paid plans carry no checkout
// while sales are closed — their action area states that honestly.
export default function PlanCards({ cards, strings }: { cards: PlanCard[]; strings: UiStrings }) {
  const [billing, setBilling] = useState<"month" | "year">("month");
  const shared = cards.filter((c) => !c.name.includes("yearly") && c.cta);
  const monthOnly = cards.filter((c) => !c.name.includes("yearly") && !c.cta);
  const yearly = cards.filter((c) => c.name.includes("yearly"));
  const shown = billing === "month" ? monthOnly : yearly;
  const list = [...shared, ...shown];

  return (
    <div className="ss-plans-block">
      <div className="ss-toggle" role="group" aria-label={strings.plans.billingAria}>
        <button type="button" aria-pressed={billing === "month"} onClick={() => setBilling("month")}>
          {strings.plans.monthly}
        </button>
        <button type="button" aria-pressed={billing === "year"} onClick={() => setBilling("year")}>
          {strings.plans.yearly}
        </button>
      </div>
      <div className="ss-plans">
        {list.map((c) => (
          <article key={c.name} className={c.featured ? "ss-plan ss-plan--hot" : "ss-plan"}>
            {c.featured ? <span className="ss-plan-badge">{strings.plans.recommended}</span> : null}
            <h3>{c.name}</h3>
            <p className="ss-price">
              {c.big}
              {c.per ? <span className="ss-price-per">{c.per}</span> : null}
            </p>
            {c.renew ? <p className="ss-plan-renew">{c.renew}</p> : null}
            <ul>
              {c.bullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
            {c.cta ? (
              <a className="ss-cta" href={c.cta.href}>
                {c.cta.label}
              </a>
            ) : (
              <p className="ss-coming">{strings.plans.soon}</p>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
