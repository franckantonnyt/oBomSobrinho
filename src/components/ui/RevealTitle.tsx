"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/useScene";

/** Título de seção que acende palavra por palavra enquanto sobe na tela. A última palavra
 *  termina com opacidade 1 quando o título passa de 60% da altura da janela. */
export function RevealTitle({ text, className = "h2" }: { text: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const words = text.split(" ");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const spans = Array.from(el.querySelectorAll<HTMLElement>(".wd"));
    const reduce = prefersReducedMotion();
    const paint = () => {
      const vh = window.innerHeight;
      const top = el.getBoundingClientRect().top;
      if (top > vh) return;
      const p = reduce ? 1 : Math.max(0, Math.min(1, (vh * 0.95 - top) / (vh * 0.35)));
      spans.forEach((w, i) => {
        const s = i / spans.length;
        w.style.opacity = String(p > s ? Math.min(1, 0.2 + (p - s) * spans.length * 0.9) : 0.2);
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

  return (
    <h2 ref={ref} className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} className="wd" aria-hidden="true">
          {w}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </h2>
  );
}
