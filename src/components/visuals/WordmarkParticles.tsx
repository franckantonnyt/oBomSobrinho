"use client";

import { useEffect, useRef } from "react";
import { site } from "@/content/site";
import { prefersReducedMotion } from "@/lib/useScene";
import { clamp } from "@/lib/math";

type Pt = { tx: number; ty: number; sx: number; sy: number; x: number; y: number; vx: number; vy: number };

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** O nome da marca feito de pontos que se juntam conforme a rolagem chega. O mouse empurra os
 *  pontos e acende as cores da marca onde passa; no toque a marca já aparece colorida.
 *  O desenho só roda com o canvas na tela e para quando ele sai. */
export function WordmarkParticles() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    const holder = cv?.parentElement;
    if (!cv || !ctx || !holder) return;
    const canvas = cv;
    const px = ctx;
    const reduce = prefersReducedMotion();
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let pts: Pt[] = [];
    let w = 0;
    let h = 0;
    let size = 2;
    let grad: CanvasGradient | null = null;
    let progress = reduce ? 1 : 0;
    let live = false;
    let running = false;
    let raf = 0;
    const mouse = { x: -9999, y: -9999 };

    function build() {
      const W = holder!.clientWidth;
      if (!W) return;
      // A fonte do next/font publica o nome real da família nesta variável CSS.
      const family = getComputedStyle(canvas).getPropertyValue("--font-space-grotesk").trim() || "sans-serif";
      const off = document.createElement("canvas");
      const o = off.getContext("2d");
      if (!o) return;
      o.font = `700 200px ${family}`;
      let m = o.measureText(site.longName);
      const tw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
      const fs = Math.floor((200 * (W - 4)) / tw);
      o.font = `700 ${fs}px ${family}`;
      m = o.measureText(site.longName);
      const asc = Math.ceil(m.actualBoundingBoxAscent);
      const dsc = Math.ceil(m.actualBoundingBoxDescent);
      const tH = asc + dsc + 4;
      const pad = Math.round(tH * 0.45);
      w = W;
      h = tH + pad * 2;
      off.width = W;
      off.height = tH;
      o.font = `700 ${fs}px ${family}`;
      o.fillStyle = "#fff";
      o.fillText(site.longName, m.actualBoundingBoxLeft + 2, asc + 2);
      const data = o.getImageData(0, 0, W, tH).data;
      const gap = W < 600 ? 3 : 4;
      size = W < 600 ? 1.7 : 2.2;
      pts = [];
      for (let y = 0; y < tH; y += gap)
        for (let x = 0; x < W; x += gap) {
          if (data[(y * W + x) * 4 + 3] <= 140) continue;
          const sx = x + (Math.random() - 0.5) * W * 0.5;
          const sy = Math.random() * h;
          pts.push({ tx: x, ty: y + pad, sx, sy, x: sx, y: sy, vx: 0, vy: 0 });
        }
      canvas.width = W * dpr;
      canvas.height = h * dpr;
      canvas.style.height = `${h}px`;
      px.setTransform(dpr, 0, 0, dpr, 0, 0);
      grad = px.createLinearGradient(0, 0, W, 0);
      grad.addColorStop(0, "#25d366");
      grad.addColorStop(0.35, "#a855f7");
      grad.addColorStop(0.7, "#8b46f6");
      grad.addColorStop(1, "#25d366");
      if (reduce) {
        for (const p of pts) {
          p.x = p.tx;
          p.y = p.ty;
        }
        paint();
      }
    }

    function paint() {
      px.clearRect(0, 0, w, h);
      const R = 230;
      const hot: Pt[] = [];
      if (fine) px.fillStyle = "rgba(255,255,255,.34)";
      else {
        px.fillStyle = grad ?? "#fff";
        px.globalAlpha = 0.7;
      }
      for (const p of pts) {
        px.fillRect(p.x, p.y, size, size);
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        if (dx * dx + dy * dy < R * R) hot.push(p);
      }
      px.globalAlpha = 1;
      // Brilho com as cores da marca perto do cursor (a lanterna).
      if (hot.length && grad) {
        px.fillStyle = grad;
        for (const p of hot) {
          const d = Math.hypot(p.x - mouse.x, p.y - mouse.y);
          px.globalAlpha = Math.min(1, (1 - d / R) * 1.4);
          px.fillRect(p.x - 0.3, p.y - 0.3, size + 0.6, size + 0.6);
        }
        px.globalAlpha = 1;
      }
      // Enquanto se forma, as cores aparecem por inteiro e somem ao assentar.
      const e = ease(progress);
      if (e < 0.98 && grad) {
        px.globalAlpha = 0.55 * (1 - e);
        px.fillStyle = grad;
        for (let j = 0; j < pts.length; j += 2) px.fillRect(pts[j].x, pts[j].y, size, size);
        px.globalAlpha = 1;
      }
    }

    function step() {
      if (!live) {
        running = false;
        return;
      }
      const e = ease(progress);
      const R = 90;
      let motion = 0;
      for (const p of pts) {
        const hx = p.sx + (p.tx - p.sx) * e;
        const hy = p.sy + (p.ty - p.sy) * e;
        p.vx += (hx - p.x) * 0.07;
        p.vy += (hy - p.y) * 0.07;
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < R * R) {
          const d = Math.sqrt(d2) || 1;
          const f = (1 - d2 / (R * R)) * 2.6;
          p.vx += (dx / d) * f;
          p.vy += (dy / d) * f;
        }
        p.vx *= 0.8;
        p.vy *= 0.8;
        p.x += p.vx;
        p.y += p.vy;
        motion += Math.abs(p.vx) + Math.abs(p.vy) + Math.abs(hx - p.x) + Math.abs(hy - p.y);
      }
      paint();
      // Assentou e sem cursor em cima: para de redesenhar até o próximo movimento ou rolagem.
      if (progress >= 1 && mouse.x < 0 && motion < pts.length * 0.01) {
        running = false;
        return;
      }
      raf = requestAnimationFrame(step);
    }
    const wake = () => {
      if (reduce || running || !live) return;
      running = true;
      raf = requestAnimationFrame(step);
    };

    const io = new IntersectionObserver((es) => {
      live = es[0].isIntersecting;
      wake();
    });
    io.observe(canvas);
    const onScroll = () => {
      if (reduce) return;
      const r = canvas.getBoundingClientRect();
      progress = clamp((window.innerHeight - r.top - h * 0.15) / (h * 0.9 + 60));
      wake();
    };
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      wake();
    };
    const onLeave = () => (mouse.x = mouse.y = -9999);
    let timer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        // Só a altura mudou (barra do navegador no celular): não refaz os pontos.
        if (holder.clientWidth === w) return;
        build();
        onScroll();
      }, 200);
    };
    if (!reduce) {
      canvas.addEventListener("pointermove", onMove, { passive: true });
      canvas.addEventListener("pointerleave", onLeave);
      window.addEventListener("scroll", onScroll, { passive: true });
    }
    window.addEventListener("resize", onResize);
    let gone = false;
    void (document.fonts?.ready ?? Promise.resolve()).then(() => {
      if (gone) return;
      build();
      onScroll();
    });

    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      io.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={ref} id="wm" aria-hidden="true" />;
}
