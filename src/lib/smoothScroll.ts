import type Lenis from "lenis";

/** A instância da Lenis da página atual (cada página liga a sua no `PageShell`). */
let current: Lenis | null = null;

export function setSmoothScroller(lenis: Lenis | null) {
  current = lenis;
}

/** Rola até uma posição em px, suave quando a Lenis está ligada. */
export function scrollToY(y: number) {
  if (current) current.scrollTo(y);
  else window.scrollTo({ top: y, behavior: "smooth" });
}
