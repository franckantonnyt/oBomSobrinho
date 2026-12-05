"use client";

import { useId, useState } from "react";
import { atenda } from "@/content/atenda";
import { cn } from "@/lib/cn";
import { Reveal } from "./Reveal";

export function Faq() {
  const [open, setOpen] = useState<Set<number>>(new Set());
  const id = useId();
  return (
    <div className="faq">
      {atenda.faq.items.map((it, i) => {
        const isOpen = open.has(i);
        return (
          <Reveal key={it.q} className={cn("glass-card qa", isOpen && "open")}>
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={`${id}-${i}`}
              onClick={() =>
                setOpen((cur) => {
                  const next = new Set(cur);
                  if (!next.delete(i)) next.add(i);
                  return next;
                })
              }
            >
              {it.q}
            </button>
            <div className="ans" id={`${id}-${i}`} role="region">
              <div>
                <p>{it.a}</p>
              </div>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}
