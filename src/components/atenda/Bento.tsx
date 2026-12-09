"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { atenda } from "@/content/atenda";
import { useLoopWhenVisible } from "@/lib/useScene";
import { cn } from "@/lib/cn";
import { CountUp } from "./CountUp";
import { useRevealed } from "./Reveal";

const { bento } = atenda;

function PipelineTile() {
  const p = bento.pipeline;
  const [moved, setMoved] = useState(false);
  const board = useRef<HTMLDivElement>(null);
  const mover = useRef<HTMLDivElement>(null);
  const slotA = useRef<HTMLDivElement>(null);
  const slotB = useRef<HTMLDivElement>(null);
  const at = useRef<HTMLDivElement | null>(null);

  // Posiciona o card móvel sobre o espaço reservado (A = Novo, B = Qualificado).
  const place = (slot: HTMLDivElement | null, instant = false) => {
    const m = mover.current;
    const b = board.current?.getBoundingClientRect();
    const r = slot?.getBoundingClientRect();
    if (!m || !b || !r) return;
    if (instant) m.style.transition = "none";
    m.style.width = `${r.width}px`;
    m.style.transform = `translate(${r.left - b.left}px,${r.top - b.top}px)`;
    if (instant) {
      void m.offsetWidth;
      m.style.transition = "";
    }
    at.current = slot;
  };

  useEffect(() => {
    place(slotA.current, true);
    const onResize = () => place(at.current, true);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const ref = useLoopWhenVisible<HTMLElement>(async (wait, reduce) => {
    const m = mover.current;
    if (!m) return;
    place(slotA.current, true);
    await wait(1600);
    m.classList.add("lift");
    place(slotB.current);
    setMoved(true);
    await wait(1200);
    m.classList.remove("lift");
    await wait(2600);
    if (reduce) return;
    m.style.transition = "opacity .4s";
    m.style.opacity = "0";
    await wait(450);
    place(slotA.current, true);
    m.style.opacity = "1";
    setMoved(false);
    await wait(700);
  });
  const inView = useRevealed(ref);

  return (
    <article
      ref={ref}
      className={cn("glass-card tile w2 stag", inView && "in")}
    >
      <h3>{p.title}</h3>
      <p>{p.text}</p>
      <div className="viz fill">
        <div className="board" ref={board} role="img" aria-label={p.title}>
          {p.columns.map((col, i) => (
            <div key={col.name} className="col">
              <div className="ch">
                {col.name}
                <span>{col.cards.length + Number(i === (moved ? 1 : 0))}</span>
              </div>
              {i === 0 ? <div className="slot" ref={slotA} /> : null}
              {col.cards.map((c) => (
                <div key={c.name} className="kc">
                  <b>{c.name}</b>
                  <span>{c.note}</span>
                </div>
              ))}
              {i === 1 ? <div className="slot" ref={slotB} /> : null}
            </div>
          ))}
          <div className="kc mover" ref={mover}>
            <em className={cn("ai-tag", moved && "show")}>{p.tag}</em>
            <b>{p.moving.name}</b>
            <span>{p.moving.note}</span>
          </div>
        </div>
      </div>
    </article>
  );
}

function PanelTile() {
  const p = bento.panel;
  const ref = useRef<HTMLElement>(null);
  const inView = useRevealed(ref);
  return (
    <article ref={ref} className={cn("glass-card tile stag", inView && "in")} style={{ transitionDelay: ".1s" }}>
      <h3>{p.title}</h3>
      <p>{p.text}</p>
      <div className="viz">
        <div className="stat">
          <span>
            <CountUp to={p.value} start={inView} />
          </span>
        </div>
        <div className="stat-l">{p.label}</div>
        <div className="spark" aria-hidden>
          {p.bars.map((h, k) => (
            <i
              key={k}
              style={{ "--h": `${h}%`, height: inView ? `${h}%` : undefined, transitionDelay: `${350 + k * 90}ms` } as CSSProperties}
            />
          ))}
        </div>
      </div>
    </article>
  );
}

function TeamTile() {
  const t = bento.team;
  const [owner, setOwner] = useState(0);
  const [pressed, setPressed] = useState<0 | 1 | 2>(0);

  const ref = useLoopWhenVisible<HTMLElement>(async (wait) => {
    setOwner(0);
    await wait(1900);
    setPressed(1);
    await wait(220);
    setPressed(0);
    setOwner(1);
    await wait(2100);
    setPressed(2);
    await wait(220);
    setPressed(0);
    setOwner(2);
    await wait(2600);
  });
  const inView = useRevealed(ref);

  return (
    <article
      ref={ref}
      className={cn("glass-card tile stag", inView && "in")}
    >
      <h3>{t.title}</h3>
      <p>{t.text}</p>
      <div className="viz team" role="img" aria-label={t.title}>
        {t.rows.map((r, i) => (
          <div key={r.initials} className={cn("trow", owner === i && "on")}>
            <span className="tav" style={{ background: r.bg, color: r.fg }}>
              {r.initials}
            </span>
            <span className="nm2">{r.name}</span>
            <span className="chipc">{t.customer}</span>
          </div>
        ))}
        <div className="tbtns">
          <span className={cn(pressed === 1 && "press")}>{t.take}</span>
          <span className={cn(pressed === 2 && "press")}>{t.transfer}</span>
        </div>
      </div>
    </article>
  );
}

const QR_CELLS = Array.from({ length: 121 }, (_, n) => {
  const x = n % 11;
  const y = Math.floor(n / 11);
  const finder = (x < 3 && y < 3) || (x > 7 && y < 3) || (x < 3 && y > 7);
  return { on: finder || (x * 7 + y * 13 + x * y) % 5 < 2, delay: (x * 37 + y * 91 + x * y * 13) % 650 };
});

function NumberTile() {
  const n = bento.number;
  const [qr, setQr] = useState(false);
  const [lit, setLit] = useState(0);

  const ref = useLoopWhenVisible<HTMLElement>(async (wait, reduce) => {
    await wait(500);
    setLit(1);
    await wait(800);
    setQr(true);
    await wait(1100);
    setLit(2);
    await wait(900);
    setLit(3);
    await wait(3200);
    if (reduce) return;
    setQr(false);
    setLit(0);
    await wait(900);
  });
  const inView = useRevealed(ref);

  return (
    <article
      ref={ref}
      id="tNum"
      className={cn("glass-card tile w2 stag", inView && "in")}
      style={{ transitionDelay: ".1s" }}
    >
      <div className="numl">
        <h3>{n.title}</h3>
        <p>{n.text}</p>
        <div className="conn">
          {n.steps.map((s, i) => (
            <div key={s} className={cn("l", lit > i && "on")}>
              <i />
              {s}
            </div>
          ))}
        </div>
      </div>
      <div className={cn("qr", qr && "show")} aria-hidden>
        {QR_CELLS.map((c, i) => (
          <i key={i} className={c.on ? undefined : "e"} style={{ transitionDelay: `${c.delay}ms` }} />
        ))}
      </div>
    </article>
  );
}

/** Card só de texto, no mesmo vidro dos outros. */
function TextTile({ title, text, delay }: { title: string; text: string; delay: number }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useRevealed(ref);
  return (
    <article ref={ref} className={cn("glass-card tile tx stag", inView && "in")} style={{ transitionDelay: `${delay}s` }}>
      <h3>{title}</h3>
      <p>{text}</p>
    </article>
  );
}

export function Bento() {
  return (
    <div className="bento">
      <PipelineTile />
      <PanelTile />
      <TeamTile />
      <NumberTile />
      {bento.extras.map((e, i) => (
        <TextTile key={e.title} title={e.title} text={e.text} delay={i * 0.1} />
      ))}
    </div>
  );
}
