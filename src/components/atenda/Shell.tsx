"use client";

import { useEffect, useState, type ReactNode } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { cn } from "@/lib/cn";

/** Raiz da página: libera a entrada animada (`.ready`) e liga a rolagem suave no mouse.
 *  No toque a rolagem é a nativa (Lenis só suaviza roda e trackpad) e, com movimento
 *  reduzido, a Lenis deixa a rolagem instantânea. */
export function AtendaShell({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 120);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const lenis = new Lenis({ autoRaf: true, lerp: 0.085 });

    // Âncoras do menu: rola até a seção deixando espaço para o cabeçalho fixo.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      const id = a?.getAttribute("href");
      if (!a || !id || id.length < 2) return;
      const el = document.getElementById(id.slice(1));
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el, { offset: -90 });
      history.replaceState(null, "", id);
    };
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      lenis.destroy();
    };
  }, []);

  return <div className={cn("atd", ready && "ready")}>{children}</div>;
}
