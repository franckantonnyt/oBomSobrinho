"use client";

import { useRef, type CSSProperties } from "react";
import { Check, X } from "lucide-react";
import { atenda } from "@/content/atenda";
import type { AtendaPlan } from "@/content/atenda";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/cn";
import { CountUp } from "./CountUp";
import { AtendaCta, ExtLink } from "./Links";
import { Reveal, useRevealed } from "./Reveal";

const { plans } = atenda;

function Metric({ small, value, unit, bar, inView }: { small: string; value: number; unit: string; bar: number; inView: boolean }) {
  return (
    <div className="m">
      <small>{small}</small>
      <div className="n">
        <b>
          <CountUp to={value} start={inView} />
        </b>
        <span>{unit}</span>
      </div>
      <div className="track">
        <i style={{ "--w": `${bar}%`, width: inView ? `${bar}%` : undefined, transitionDelay: ".35s" } as CSSProperties} />
      </div>
    </div>
  );
}

const MAX_CLIENTS = Math.max(...plans.items.map((p) => p.clients));
const MAX_SEATS = Math.max(...plans.items.map((p) => p.seats));

function PlanCard({ plan, index }: { plan: AtendaPlan; index: number }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useRevealed(ref);
  return (
    <article
      ref={ref}
      className={cn("glass-card plan stag", plan.highlight && "hl", inView && "in")}
      style={index ? { transitionDelay: `${index * 0.12}s` } : undefined}
    >
      <span className="badge">{plan.badge}</span>
      <h3>{plan.name}</h3>
      <p className="who">{plan.who}</p>
      <p className="price">
        <b>R$ {plan.price}</b>
        <span>{plans.perMonth}</span>
      </p>
      <div className="size">
        <Metric small={plans.around} value={plan.clients} unit={plans.clientsUnit} bar={(plan.clients / MAX_CLIENTS) * 100} inView={inView} />
        <Metric small={"\u00a0"} value={plan.seats} unit={plan.seatsLabel} bar={(plan.seats / MAX_SEATS) * 100} inView={inView} />
      </div>
      <ul className="rows">
        {plan.rows.map((r) => (
          <li key={r.label} className={cn(!r.on && "no")}>
            <span className="ck">{r.on ? <Check aria-hidden strokeWidth={2.6} /> : <X aria-hidden strokeWidth={2.2} />}</span>
            {r.label}
          </li>
        ))}
      </ul>
      <div className="go">
        <AtendaCta variant={plan.highlight ? "premium" : "outline"}>{plan.cta}</AtendaCta>
      </div>
    </article>
  );
}

export function Plans() {
  return (
    <>
      <div className="plans">
        {plans.items.map((p, i) => (
          <PlanCard key={p.name} plan={p} index={i} />
        ))}
      </div>
      <Reveal as="p" className="scalenote">
        {plans.scaleNote}
      </Reveal>
      <Reveal className="under">
        {plans.under.map((t) => (
          <p key={t}>{t}</p>
        ))}
        <p className="dim">
          {plans.talk.before}
          <ExtLink href={buildWhatsAppUrl(plans.talk.message)} className="under-link">
            {plans.talk.link}
          </ExtLink>
        </p>
      </Reveal>
    </>
  );
}
