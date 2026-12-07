"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { prefersReducedMotion } from "@/lib/useScene";

/** Mini tela que avança sozinha enquanto está na tela. Os filhos `[data-k]` acendem (`.on`)
 *  em ordem e o ciclo recomeça depois de `hold` passos. Com `one` só um acende por vez.
 *  `active` (cenas empilhadas) pausa a tela quando outra está na frente e a reinicia ao voltar.
 *  Os filhos têm classe fixa: quem liga e desliga `.on` é este relógio, não o React. */
export function Vg({
  ms = 900,
  hold = 3,
  one = false,
  active = true,
  className,
  children,
}: {
  ms?: number;
  hold?: number;
  one?: boolean;
  active?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const state = useRef({ step: -1, visible: false, active, paint: () => {} });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const st = state.current;
    const ks = Array.from(el.querySelectorAll<HTMLElement>("[data-k]"));
    const max = Math.max(0, ...ks.map((k) => Number(k.dataset.k)));
    const reduce = prefersReducedMotion();
    st.paint = () => {
      const lit = ((st.step % (max + 1)) + (max + 1)) % (max + 1);
      for (const k of ks) {
        const n = Number(k.dataset.k);
        k.classList.toggle("on", one ? n === lit : n <= st.step && st.step <= max + hold - 1);
      }
    };
    if (reduce) {
      st.step = one ? 0 : max;
      st.paint();
      return;
    }
    const io = new IntersectionObserver((es) => (st.visible = es[0].isIntersecting), { threshold: 0.25 });
    io.observe(el);
    const timer = setInterval(() => {
      const live = st.visible && st.active;
      el.classList.toggle("live", live);
      if (!live) return;
      st.step = one ? st.step + 1 : (st.step + 1) % (max + hold + 1);
      st.paint();
    }, ms);
    return () => {
      io.disconnect();
      clearInterval(timer);
    };
  }, [ms, hold, one]);

  // Cena que volta para a frente recomeça do zero.
  useEffect(() => {
    const st = state.current;
    const was = st.active;
    st.active = active;
    if (active && !was && !prefersReducedMotion()) {
      st.step = -1;
      st.paint();
    }
  }, [active]);

  return (
    <div ref={ref} className={cn("vg", className)}>
      {children}
    </div>
  );
}
