"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { howItWorks as content } from "@/content/howItWorks";
import { cn } from "@/lib/cn";
import { prefersReducedMotion } from "@/lib/useScene";
import { Ico } from "@/components/ui/Ico";
import { RevealTitle } from "@/components/ui/RevealTitle";
import { Vg } from "@/components/ui/Vg";
import { clamp } from "@/lib/math";


/** 06: três passos ligados por uma linha que enche com a rolagem; o primeiro é um WhatsApp de verdade. */
export function HowItWorks() {
  const stepsRef = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(0);
  const wa = content.whatsapp;

  useEffect(() => {
    const steps = stepsRef.current;
    if (!steps) return;
    const track = steps.querySelector<HTMLElement>(".track2");
    const reduce = prefersReducedMotion();
    const paint = () => {
      const vh = window.innerHeight;
      const r = steps.getBoundingClientRect();
      const p = reduce ? 1 : clamp((vh * 0.85 - r.top) / (r.height * 0.7));
      track?.style.setProperty("--p", p.toFixed(3));
      setLit(content.steps.filter((_, i) => reduce || p >= i / 2.6 - 0.001).length);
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
    <section className="sec how" id="como-funciona">
      <div className="wrap">
        <p className="kick rv">
          <b>{content.number}</b>
          {content.kicker}
        </p>
        <div className="split">
          <RevealTitle text={content.title} />
          <p className="lede rv">{content.lead}</p>
        </div>
        <div ref={stepsRef} className="steps">
          <div className="track2" aria-hidden="true">
            <i />
          </div>

          <div className={cn("cx stp rv", lit > 0 && "on")} style={{ transitionDelay: "0s" }}>
            <span className="badge">01</span>
            <Vg className="wa-mock" ms={1000} hold={4}>
              <div className="wah">
                <span className="wav">
                  <Image src="/logos/logo-o-bom-sobrinho.png" alt="" width={32} height={32} />
                </span>
                <span>
                  <b>{wa.name}</b>
                  <small>{wa.status}</small>
                </span>
                <span className="wic">
                  <Ico name="video" />
                  <Ico name="call" />
                </span>
              </div>
              <div className="wab">
                <span className="wday">{wa.day}</span>
                <div className="wm out" data-k={0}>
                  {wa.out.text}
                  <em>
                    {wa.out.time}
                    <Ico name="ticks" />
                  </em>
                </div>
                <div className="wm in typ" data-k={1}>
                  <i />
                  <i />
                  <i />
                </div>
                <div className="wm in" data-k={2}>
                  {wa.in.text}
                  <em>{wa.in.time}</em>
                </div>
              </div>
            </Vg>
            <h3>{content.steps[0].title}</h3>
            <p>{content.steps[0].text}</p>
          </div>

          <div className={cn("cx stp rv", lit > 1 && "on")} style={{ transitionDelay: ".09s" }}>
            <span className="badge">02</span>
            <Vg ms={1100} hold={3}>
              {content.meters.map((m, k) => (
                <div key={m.label} className={cn("meter", m.tone)} data-k={k} style={{ "--w": m.width } as CSSProperties}>
                  {m.label}
                  <span className="tr">
                    <i />
                  </span>
                </div>
              ))}
            </Vg>
            <h3>{content.steps[1].title}</h3>
            <p>{content.steps[1].text}</p>
          </div>

          <div className={cn("cx stp rv", lit > 2 && "on")} style={{ transitionDelay: ".18s" }}>
            <span className="badge">03</span>
            <Vg ms={800} hold={3}>
              {content.switches.map((s, k) => (
                <div key={s.label} className={cn("tg", s.ai && "ai")} data-k={k}>
                  {s.label}
                  <span className="sw" />
                </div>
              ))}
            </Vg>
            <h3>{content.steps[2].title}</h3>
            <p>{content.steps[2].text}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
