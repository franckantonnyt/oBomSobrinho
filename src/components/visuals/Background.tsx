"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/useScene";

type Particle = { x: number; y: number; r: number; v: number; a: number; d: number; c: boolean };

const MOUSE_RADIUS = 200; // partículas dentro disso do cursor se ligam a ele
const PAIR_RADIUS = 120; // e entre si, abaixo disso

/** Fundo fixo das duas páginas (home e /atenda), igual ao do protótipo R7: brilho em três
 *  gradientes e partículas subindo num canvas. Só com mouse (e movimento permitido) as
 *  partículas perto do cursor se ligam a ele e entre si, a "constelação". Com movimento
 *  reduzido as partículas são desenhadas uma vez, paradas. As partículas nascem no
 *  efeito (client only), nunca na renderização, para a hidratação não divergir. */
export function Background() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const cv = ref.current;
    const cx = cv?.getContext("2d");
    if (!cv || !cx) return;
    const canvas = cv;
    const ctx = cx;
    const reduce = prefersReducedMotion();
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const mouse = { x: -1, y: -1 };
    let W = 0;
    let H = 0;
    let raf = 0;

    function size() {
      W = innerWidth;
      H = innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size();

    const N = W < 640 ? 45 : 130;
    const P: Particle[] = [];
    for (let i = 0; i < N; i++) {
      P.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: Math.random() * 1.6 + 0.4,
        v: Math.random() * 0.35 + 0.12,
        a: Math.random() * 0.5 + 0.15,
        d: Math.random() * Math.PI * 2,
        c: Math.random() < 0.25,
      });
    }
    canvas.dataset.particles = String(N);

    function draw(t: number) {
      ctx.clearRect(0, 0, W, H);
      for (const p of P) {
        if (!reduce) {
          p.y -= p.v;
          p.x += Math.sin(t / 2600 + p.d) * 0.15;
          if (p.y < -6) {
            p.y = H + 6;
            p.x = Math.random() * W;
          }
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 6.283);
        ctx.fillStyle = p.c ? `rgba(168,85,247,${p.a})` : `rgba(255,255,255,${p.a * 0.7})`;
        ctx.fill();
      }
      if (fine && !reduce && mouse.x > -1) {
        const near: Particle[] = [];
        for (const q of P) {
          const dx = q.x - mouse.x;
          const dy = q.y - mouse.y;
          if (dx * dx + dy * dy < MOUSE_RADIUS * MOUSE_RADIUS) {
            near.push(q);
            q.x += dx * -0.004;
            q.y += dy * -0.004;
          }
        }
        ctx.lineWidth = 1;
        for (let a = 0; a < near.length; a++) {
          const na = near[a];
          const da = Math.hypot(na.x - mouse.x, na.y - mouse.y);
          ctx.strokeStyle = `rgba(168,85,247,${(0.5 * (1 - da / MOUSE_RADIUS)).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(mouse.x, mouse.y);
          ctx.lineTo(na.x, na.y);
          ctx.stroke();
          for (let b = a + 1; b < near.length; b++) {
            const nb = near[b];
            const d = Math.hypot(na.x - nb.x, na.y - nb.y);
            if (d < PAIR_RADIUS) {
              ctx.strokeStyle = `rgba(255,255,255,${(0.16 * (1 - d / PAIR_RADIUS)).toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(na.x, na.y);
              ctx.lineTo(nb.x, nb.y);
              ctx.stroke();
            }
          }
        }
      }
      if (!reduce) raf = requestAnimationFrame(draw);
    }

    function start() {
      if (!raf) raf = requestAnimationFrame(draw);
    }
    function stop() {
      cancelAnimationFrame(raf);
      raf = 0;
    }

    // A barra de URL do celular dispara resize só de altura: só a largura refaz o canvas.
    const onResize = () => {
      if (innerWidth === W) return;
      size();
      if (reduce) draw(0);
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onLeave = () => {
      mouse.x = mouse.y = -1;
    };

    addEventListener("resize", onResize);
    if (reduce) {
      draw(0);
    } else {
      document.addEventListener("visibilitychange", onVisibility);
      if (fine) {
        addEventListener("pointermove", onMove, { passive: true });
        document.addEventListener("mouseleave", onLeave);
      }
      start();
    }
    const fade = requestAnimationFrame(() => setOn(true));

    return () => {
      stop();
      cancelAnimationFrame(fade);
      removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <>
      <div aria-hidden className="site-bg-glow" />
      <canvas ref={ref} aria-hidden className="site-bg-canvas" data-on={on ? "" : undefined} />
    </>
  );
}
