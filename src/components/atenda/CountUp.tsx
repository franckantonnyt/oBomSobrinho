"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { prefersReducedMotion } from "@/lib/useScene";

/** Número que sobe de 0 até `to` quando `start` vira true. O HTML do servidor já traz o valor final. */
export function CountUp({ to, start, duration = 1500 }: { to: number; start: boolean; duration?: number }) {
  const [val, setVal] = useState(to);

  // Antes da primeira pintura: o HTML do servidor traz o valor final, o cliente zera sem piscar.
  useLayoutEffect(() => {
    if (!prefersReducedMotion()) setVal(0);
  }, []);

  useEffect(() => {
    if (!start || prefersReducedMotion()) return;
    let raf = 0;
    let t0 = 0;
    const timer = setTimeout(() => {
      const tick = (t: number) => {
        if (!t0) t0 = t;
        const p = Math.min(1, (t - t0) / duration);
        setVal(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, 350);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [start, to, duration]);

  return <>{val.toLocaleString("pt-BR")}</>;
}
