"use client";

import { useEffect, useRef } from "react";
import { atenda } from "@/content/atenda";
import { prefersReducedMotion } from "@/lib/useScene";

type P = { x: number; y: number; tx: number; ty: number; vx: number; vy: number; c: boolean };

/** "Atenda" se forma com partículas; o mouse espalha. Pausa fora da tela. */
export function ParticleWord() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const canvas = cv;
    const px = ctx;
    const reduce = prefersReducedMotion();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let pts: P[] = [];
    let w = 0;
    let builtW = 0;
    let h = 0;
    let raf = 0;
    let visible = false;
    let running = false;
    const mouse = { x: -999, y: -999 };

    function draw() {
      px.clearRect(0, 0, w, h);
      for (const p of pts) {
        if (!reduce) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const dd = dx * dx + dy * dy;
          if (dd < 3600) {
            const dl = Math.sqrt(dd) || 1;
            const f = ((3600 - dd) / 3600) * 4;
            p.vx += (dx / dl) * f;
            p.vy += (dy / dl) * f;
          }
          p.vx += (p.tx - p.x) * 0.045;
          p.vy += (p.ty - p.y) * 0.045;
          p.vx *= 0.82;
          p.vy *= 0.82;
          p.x += p.vx;
          p.y += p.vy;
        }
      }
      // Duas passadas por cor: evita trocar o fillStyle a cada partícula.
      for (const accent of [false, true]) {
        px.fillStyle = accent ? "rgba(196,165,255,.95)" : "rgba(255,255,255,.92)";
        for (const p of pts) if (p.c === accent) px.fillRect(p.x, p.y, 1.8, 1.8);
      }
    }
    function loop() {
      draw();
      if (visible && !reduce) raf = requestAnimationFrame(loop);
      else running = false;
    }

    function build() {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      if (!w || w === builtW) return; // só a altura mudou (barra do navegador): nada a refazer
      builtW = w;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      px.setTransform(dpr, 0, 0, dpr, 0, 0);
      const off = document.createElement("canvas");
      off.width = w;
      off.height = h;
      const o = off.getContext("2d");
      if (!o) return;
      const fs = Math.min(h * 0.8, w * 0.21);
      // next/font publica o nome real da família nesta variável CSS.
      const family = getComputedStyle(canvas).getPropertyValue("--font-space-grotesk").trim() || "sans-serif";
      o.font = `700 ${fs}px ${family}`;
      o.textAlign = "center";
      o.textBaseline = "middle";
      o.fillStyle = "#fff";
      o.fillText(atenda.final.word, w / 2, h / 2 + fs * 0.04);
      const data = o.getImageData(0, 0, w, h).data;
      const gap = w < 560 ? 3 : 4;
      const next: P[] = [];
      for (let y = 0; y < h; y += gap)
        for (let x = 0; x < w; x += gap)
          if (data[(y * w + x) * 4 + 3] > 130)
            next.push({ x: Math.random() * w, y: Math.random() * h, tx: x, ty: y, vx: 0, vy: 0, c: Math.random() < 0.22 });
      pts = next;
      if (reduce) {
        for (const p of pts) {
          p.x = p.tx;
          p.y = p.ty;
        }
        draw();
      }
    }

    const io = new IntersectionObserver(
      (es) => {
        visible = es[0].isIntersecting;
        if (visible && !reduce) {
          for (const p of pts) {
            p.x = Math.random() * w;
            p.y = h + Math.random() * 60;
            p.vx = p.vy = 0;
          }
          if (!running) {
            running = true;
            raf = requestAnimationFrame(loop);
          }
        }
      },
      { threshold: 0.3 },
    );
    io.observe(canvas);

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const onLeave = () => (mouse.x = mouse.y = -999);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    let timer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(build, 200);
    };
    window.addEventListener("resize", onResize);
    let cancelled = false;
    void (document.fonts?.ready ?? Promise.resolve()).then(() => {
      if (!cancelled) build();
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      io.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={ref} id="ptext" role="img" aria-label={atenda.final.word} />;
}
