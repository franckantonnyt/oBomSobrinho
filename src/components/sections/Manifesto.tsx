"use client";

import { Fragment, useEffect, useRef } from "react";
import { manifesto } from "@/content/manifesto";
import { prefersReducedMotion } from "@/lib/useScene";
import { clamp } from "@/lib/math";

/** Palavras do manifesto que ganham o degradê. */
const GRADIENT = /^(jeito|seu\.)$/;

/** 01: o manifesto aparece palavra por palavra, do borrado ao nítido, com a rolagem.
 *  Mede o estado final: com o título na metade da tela toda palavra tem opacidade 1 e `filter: none`. */
export function Manifesto() {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const segRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const title = titleRef.current;
    if (!title) return;
    const words = Array.from(title.querySelectorAll<HTMLElement>(".mw"));
    const reduce = prefersReducedMotion();
    const paint = () => {
      const vh = window.innerHeight;
      const top = title.getBoundingClientRect().top;
      const p = reduce ? 1 : clamp((vh * 0.92 - top) / (vh * 0.34));
      const n = words.length;
      words.forEach((w, i) => {
        // A janela de cada palavra tem 6/n de largura e a última termina junto com p = 1.
        const t = clamp(((p * (1 + 6 / n) - i / n) * n) / 6);
        w.style.opacity = (0.12 + 0.88 * t).toFixed(3);
        w.style.filter = t >= 1 ? "none" : `blur(${((1 - t) * 8).toFixed(1)}px)`;
      });
    };
    paint();
    window.addEventListener("scroll", paint, { passive: true });
    window.addEventListener("resize", paint);
    return () => {
      window.removeEventListener("scroll", paint);
      window.removeEventListener("resize", paint);
    };
  }, []);

  // Um segmento aceso por vez, só enquanto a faixa está na tela.
  useEffect(() => {
    const list = segRef.current;
    if (!list) return;
    const items = Array.from(list.querySelectorAll("li"));
    let cur = 0;
    let visible = false;
    items[0]?.classList.add("on");
    if (prefersReducedMotion()) return;
    const io = new IntersectionObserver((es) => (visible = es[0].isIntersecting), { threshold: 0.3 });
    io.observe(list.parentElement ?? list);
    const timer = setInterval(() => {
      if (!visible) return;
      items[cur].classList.remove("on");
      cur = (cur + 1) % items.length;
      items[cur].classList.add("on");
    }, 1600);
    return () => {
      io.disconnect();
      clearInterval(timer);
    };
  }, []);

  return (
    <section className="auth" aria-labelledby="auth-t">
      <div className="wrap">
        <p className="kick rv">
          <b>{manifesto.number}</b>
          {manifesto.kicker}
        </p>
        <h2 id="auth-t" ref={titleRef} className="mani" aria-label={manifesto.lines.join(" ")}>
          {manifesto.lines.map((line, li) => (
            <Fragment key={line}>
              {li > 0 ? <br /> : null}
              {line.split(" ").map((w, i, all) => (
                <Fragment key={i}>
                  <span className={GRADIENT.test(w) ? "mw hl grad" : "mw hl"} aria-hidden="true">
                    {w}
                  </span>
                  {i < all.length - 1 ? " " : null}
                </Fragment>
              ))}
            </Fragment>
          ))}
        </h2>
      </div>
      <div className="wrap">
        <div className="segs rv" aria-label={manifesto.segmentsAria}>
          <span className="lb">{manifesto.segmentsLabel}</span>
          <ul ref={segRef}>
            {manifesto.segments.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
