"use client";

import { useEffect } from "react";
import { prefersReducedMotion } from "@/lib/useScene";

/** Efeitos soltos da home que olham a página toda (não têm dono em uma seção):
 *  entrada dos blocos `.rv` ao aparecer e a luz que segue o mouse nos cartões `.cx`. */
export function HomeEffects() {
  useEffect(() => {
    const reduce = prefersReducedMotion();
    const targets = document.querySelectorAll<HTMLElement>(".obs .rv");
    // Atributo (e não classe): o React reescreve `className` dos blocos que mudam de estado.
    const show = (el: Element) => el.setAttribute("data-in", "");
    let io: IntersectionObserver | null = null;
    if (reduce) {
      targets.forEach(show);
    } else {
      io = new IntersectionObserver(
        (es) => {
          for (const e of es) {
            if (!e.isIntersecting) continue;
            show(e.target);
            io?.unobserve(e.target);
          }
        },
        { threshold: 0.15 },
      );
      targets.forEach((el) => io?.observe(el));
    }

    let onMove: ((e: PointerEvent) => void) | null = null;
    if (!reduce && matchMedia("(hover: hover) and (pointer: fine)").matches) {
      onMove = (e) => {
        const c = (e.target as Element).closest<HTMLElement>(".cx");
        if (!c) return;
        const r = c.getBoundingClientRect();
        c.style.setProperty("--mx", `${e.clientX - r.left}px`);
        c.style.setProperty("--my", `${e.clientY - r.top}px`);
      };
      document.addEventListener("pointermove", onMove, { passive: true });
    }
    return () => {
      io?.disconnect();
      if (onMove) document.removeEventListener("pointermove", onMove);
    };
  }, []);

  return null;
}
