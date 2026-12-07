"use client";

import { useEffect, useRef, useState } from "react";
import { hero } from "@/content/hero";
import { cn } from "@/lib/cn";
import { prefersReducedMotion } from "@/lib/useScene";
import { WaLink } from "@/components/ui/WaLink";

type MarkKind = "strike" | "under";

const MARK_PATHS: Record<MarkKind, string[]> = {
  strike: ["M2 11 C 18 8.5, 34 12.5, 52 10 S 84 8.5, 98 10.5", "M8 14.5 C 30 12, 58 15.5, 94 12.5"],
  under: ["M1 9 C 22 15, 58 3, 99 8.5"],
};

const CHAR_STEP_MS = 13;

/** Palavras do texto, cada uma com as letras em spans (letra sob o mouse vira contorno). */
function Words({ text, start, stagger }: { text: string; start: number; stagger: boolean }) {
  // `start` é o índice global da primeira letra do trecho: puro, igual no servidor e no cliente.
  let n = start;
  return text.split(/(\s+)/).map((part, i) => {
    if (!part) return null;
    if (/^\s+$/.test(part)) return " ";
    return (
      <span key={i} className="w">
        {Array.from(part).map((c, j) => (
          <Char key={j} c={c} delay={stagger ? n++ * CHAR_STEP_MS : undefined} />
        ))}
      </span>
    );
  });
}

/** Índice global da primeira letra de cada trecho (lead, mark, tail) de cada linha. */
const SEGMENT_STARTS = (() => {
  let n = 0;
  const count = (t: string) => t.replace(/\s+/g, "").length;
  return hero.lines.map((l) => {
    const lead = n;
    n += count(l.lead);
    const mark = n;
    n += count(l.mark);
    const tail = n;
    n += count(l.tail);
    return { lead, mark, tail };
  });
})();

function Char({ c, delay }: { c: string; delay?: number }) {
  return (
    <span className="ch" style={delay === undefined ? undefined : { transitionDelay: `${delay}ms` }}>
      {c}
    </span>
  );
}

export function Hero() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const ttRef = useRef<HTMLHeadingElement>(null);
  const selRef = useRef<HTMLDivElement>(null);
  const [pre, setPre] = useState(true);
  const [staggered, setStaggered] = useState(true);
  const [marks, setMarks] = useState({ strike: false, under: false });

  // Entrada em ordem: letras em contorno, preenchendo uma a uma, depois os dois traços à mão.
  useEffect(() => {
    const tt = ttRef.current;
    if (!tt) return;
    const total = tt.querySelectorAll(".ch").length;
    const reduce = prefersReducedMotion();
    const timers: ReturnType<typeof setTimeout>[] = [];
    let raf = 0;
    let gone = false;
    const start = () => {
      if (gone) return;
      if (reduce) {
        setPre(false);
        setStaggered(false);
        setMarks({ strike: true, under: true });
        return;
      }
      timers.push(setTimeout(() => setPre(false), 820));
      timers.push(setTimeout(() => setStaggered(false), 820 + total * CHAR_STEP_MS + 600));
      timers.push(setTimeout(() => setMarks((m) => ({ ...m, strike: true })), 1650));
      timers.push(setTimeout(() => setMarks((m) => ({ ...m, under: true })), 2350));
    };
    void (document.fonts?.ready ?? Promise.resolve()).then(() => {
      raf = requestAnimationFrame(start);
    });

    // Comprimento do traço = largura do SVG, para o desenho partir do zero.
    const sizeMarks = () => {
      tt.querySelectorAll<SVGPathElement>(".mark path").forEach((p) => {
        const r = p.ownerSVGElement?.getBoundingClientRect();
        if (r) p.style.setProperty("--len", String(Math.ceil(r.width * 1.15 + 20)));
      });
    };
    sizeMarks();
    window.addEventListener("resize", sizeMarks);
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      window.removeEventListener("resize", sizeMarks);
    };
  }, []);

  // Letra sob o mouse vira contorno com moldura de seleção (só com mouse).
  useEffect(() => {
    const tt = ttRef.current;
    const wrap = wrapRef.current;
    const sel = selRef.current;
    if (!tt || !wrap || !sel || prefersReducedMotion() || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const tag = sel.querySelector<HTMLElement>(".tag");
    const specks = sel.querySelectorAll<HTMLElement>(".sp");
    let on: HTMLElement | null = null;
    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const clear = () => {
      on?.classList.remove("on");
      on = null;
      sel.classList.remove("show");
    };
    const activate = (c: HTMLElement) => {
      if (c === on) return;
      on?.classList.remove("on");
      on = c;
      c.classList.add("on");
      const r = c.getBoundingClientRect();
      const w = wrap.getBoundingClientRect();
      const padX = 3;
      const top = r.top - w.top + r.height * 0.12;
      const h = r.height * 0.8;
      if (!sel.classList.contains("show")) sel.classList.add("snap");
      sel.style.transform = `translate(${r.left - w.left - padX}px,${top}px)`;
      sel.style.width = `${r.width + padX * 2}px`;
      sel.style.height = `${h}px`;
      if (tag) tag.textContent = `${c.textContent}  ${Math.round(r.width)} × ${Math.round(h)}`;
      specks.forEach((s) => {
        const side = Math.random() < 0.5;
        s.style.left = `${side ? rnd(-18, r.width + 18) : Math.random() < 0.5 ? rnd(-20, -8) : r.width + rnd(8, 20)}px`;
        s.style.top = `${side ? (Math.random() < 0.5 ? rnd(-18, -8) : h + rnd(8, 18)) : rnd(-10, h + 10)}px`;
        s.style.animationDelay = `${rnd(0, 1.2).toFixed(2)}s`;
      });
      sel.classList.add("show");
      requestAnimationFrame(() => requestAnimationFrame(() => sel.classList.remove("snap")));
    };
    const onMove = (e: MouseEvent) => {
      if (tt.classList.contains("pre")) return;
      const c = (e.target as Element).closest<HTMLElement>(".ch");
      if (c) activate(c);
    };
    tt.addEventListener("mousemove", onMove);
    tt.addEventListener("mouseleave", clear);
    window.addEventListener("scroll", clear, { passive: true });
    return () => {
      tt.removeEventListener("mousemove", onMove);
      tt.removeEventListener("mouseleave", clear);
      window.removeEventListener("scroll", clear);
    };
  }, []);

  // Dores: a cascata espera o título quando elas já estão na primeira tela.
  useEffect(() => {
    const items = wrapRef.current?.querySelectorAll<HTMLElement>(".pains li");
    if (!items) return;
    const reduce = prefersReducedMotion();
    const vh = window.innerHeight;
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (!e.isIntersecting) continue;
          e.target.setAttribute("data-in", "");
          io.unobserve(e.target);
        }
      },
      { threshold: 0.15 },
    );
    items.forEach((li, i) => {
      const base = li.getBoundingClientRect().top < vh * 0.95 ? 1.5 : 0;
      li.style.transitionDelay = `${base + i * 0.12}s`;
      li.querySelectorAll<SVGPathElement>("path").forEach((p, j) => {
        p.style.transitionDelay = `${base + 0.4 + i * 0.14 + j * 0.16}s`;
      });
      if (reduce) li.setAttribute("data-in", "");
      else io.observe(li);
    });
    return () => io.disconnect();
  }, []);

  return (
    <section className="hero" id="topo">
      <div className="wrap" ref={wrapRef}>
        <div className="label">
          <i />
          {hero.eyebrow}
        </div>
        <h1 ref={ttRef} className={cn("tt", pre && "pre")} aria-label={hero.lines.map((l) => l.lead + l.mark + l.tail).join(" ")}>
          {hero.lines.map((line, li) => (
            <span key={li} className={cn("ln", li === 0 ? "l1" : "l2")} aria-hidden="true">
              <span className="in">
                <Words text={line.lead} start={SEGMENT_STARTS[li].lead} stagger={staggered} />
                <span className="mk">
                  <Words text={line.mark} start={SEGMENT_STARTS[li].mark} stagger={staggered} />
                  <svg className={cn("mark", line.markKind, marks[line.markKind] && "go")} viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
                    {MARK_PATHS[line.markKind].map((d) => (
                      <path key={d} d={d} />
                    ))}
                  </svg>
                </span>
                <Words text={line.tail} start={SEGMENT_STARTS[li].tail} stagger={staggered} />
              </span>
            </span>
          ))}
        </h1>
        <p className="sub">{hero.subtitle}</p>
        <div className="ctas">
          <WaLink variant="premium" message={hero.primaryMessage}>
            {hero.primaryCta} <span className="arr">&rarr;</span>
          </WaLink>
          <a className="btn btn-outline" href={hero.secondaryHref}>
            {hero.secondaryCta}
          </a>
        </div>
        <div className="micro">{hero.micro}</div>

        <div className="pains" id="pains">
          <p className="plead">{hero.painLead}</p>
          <ul>
            {hero.painPoints.map((p) => (
              <li key={p}>
                <span className="xb">
                  <svg viewBox="0 0 12 12" aria-hidden="true">
                    <path d="M2 2l8 8" />
                    <path d="M10 2l-8 8" />
                  </svg>
                </span>
                <span className="t">{p}</span>
              </li>
            ))}
          </ul>
        </div>

        <div ref={selRef} className="sel" aria-hidden="true">
          <span className="h h1" />
          <span className="h h2" />
          <span className="h h3" />
          <span className="h h4" />
          <span className="tag" />
          {Array.from({ length: 7 }, (_, i) => (
            <span key={i} className="sp" />
          ))}
        </div>
      </div>
    </section>
  );
}
