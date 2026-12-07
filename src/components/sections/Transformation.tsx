"use client";

import { useEffect, useRef, useState } from "react";
import { transformation as content } from "@/content/transformation";
import { cn } from "@/lib/cn";
import { prefersReducedMotion } from "@/lib/useScene";
import { Ico } from "@/components/ui/Ico";
import { RevealTitle } from "@/components/ui/RevealTitle";
import { clamp } from "@/lib/math";


/** 04: antes e depois. Com a rolagem, cada linha de "hoje" é riscada e a do OBS acende. */
export function Transformation() {
  const boxRef = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(0);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const reduce = prefersReducedMotion();
    const paint = () => {
      const vh = window.innerHeight;
      const r = box.getBoundingClientRect();
      const p = reduce ? 1 : clamp((vh * 0.8 - r.top) / (r.height * 0.8));
      setDone(Math.round(p * content.pairs.length));
    };
    paint();
    window.addEventListener("scroll", paint, { passive: true });
    window.addEventListener("resize", paint);
    return () => {
      window.removeEventListener("scroll", paint);
      window.removeEventListener("resize", paint);
    };
  }, []);

  return (
    <section className="sec tf">
      <div className="wrap">
        <p className="kick rv">
          <b>{content.number}</b>
          {content.kicker}
        </p>
        <RevealTitle text={content.title} />
        <p className="lede rv">{content.lead}</p>
        <div ref={boxRef} className="vs">
          <div className="cx side before">
            <div className="sh">
              <Ico name="x" />
              {content.beforeLabel}
            </div>
            <ul>
              {content.pairs.map(([before], i) => (
                <li key={before} className={cn(i < done && "done")}>
                  <span className="mk2">
                    <Ico name="x" />
                  </span>
                  <span className="t">
                    <span>{before}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="cx side after">
            <div className="sh">
              <Ico name="check" />
              {content.afterLabel}
            </div>
            <ul>
              {content.pairs.map(([, after], i) => (
                <li key={after} className={cn(i < done && "done")}>
                  <em className="ok">
                    <Ico name="check" />
                  </em>
                  <span>{after}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
