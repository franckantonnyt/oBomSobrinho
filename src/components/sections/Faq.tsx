"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { faq, type FaqItem } from "@/content/faq";
import { cn } from "@/lib/cn";
import { Ico } from "@/components/ui/Ico";
import { RevealTitle } from "@/components/ui/RevealTitle";
import { WaLink } from "@/components/ui/WaLink";

function Answer({ item }: { item: FaqItem }) {
  if (!item.link) return <>{item.a}</>;
  const [before, after] = item.a.split("{link}");
  return (
    <>
      {before}
      <Link className="fl" href={item.link.href}>
        {item.link.label}
      </Link>
      {after}
    </>
  );
}

/** 07: título fixo ao lado e o painel de perguntas (sanfona, a primeira já aberta). */
export function Faq() {
  const uid = useId();
  const [open, setOpen] = useState<ReadonlySet<number>>(new Set([0]));
  const toggle = (i: number) =>
    setOpen((cur) => {
      const next = new Set(cur);
      if (!next.delete(i)) next.add(i);
      return next;
    });

  return (
    <section className="sec faq" id="faq">
      <div className="wrap faqg">
        <div className="lft">
          <p className="kick rv">
            <b>{faq.number}</b>
            {faq.kicker}
          </p>
          <RevealTitle text={faq.title} />
          <p className="lede rv">{faq.lead}</p>
          <WaLink small className="rv">
            <Ico name="chat" />
            {faq.whatsapp}
          </WaLink>
        </div>
        <div className="cx faqbox rv">
          {faq.items.map((item, i) => (
            <div key={item.q} className={cn("qa", open.has(i) && "open")}>
              <button type="button" aria-expanded={open.has(i)} aria-controls={`${uid}-a${i}`} id={`${uid}-q${i}`} onClick={() => toggle(i)}>
                <span>{item.q}</span>
                <span className="pl" aria-hidden="true" />
              </button>
              <div className="ans" id={`${uid}-a${i}`} role="region" aria-labelledby={`${uid}-q${i}`}>
                <div>
                  <p>
                    <Answer item={item} />
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
