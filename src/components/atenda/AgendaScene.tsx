"use client";

import { useReducer } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { atenda } from "@/content/atenda";
import type { AtendaAgendaEvent, AtendaConv } from "@/content/atenda";
import { iaReplies, useLoopWhenVisible, useThread } from "@/lib/useScene";
import { cn } from "@/lib/cn";
import { ChatHead, Compose, Rail, ThreadView } from "./AppParts";

const { agendaScene: sc, app } = atenda;
const SPARKLE = "M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z";

type S = {
  newConv: boolean;
  selected: boolean;
  want: boolean;
  agenda: boolean;
  hot: boolean;
  free: boolean[];
  booked: boolean;
  scheduled: boolean;
  toast: boolean;
};
const INITIAL: S = {
  newConv: false,
  selected: false,
  want: false,
  agenda: false,
  hot: false,
  free: [false, false, false],
  booked: false,
  scheduled: false,
  toast: false,
};

function Conv({ c }: { c: AtendaConv }) {
  return (
    <div className="conv">
      <div className="av" style={c.tone ? { background: c.tone.bg, color: c.tone.fg } : undefined}>
        {c.initials}
      </div>
      <div className="tx">
        <div className="l1">
          {c.name}
          <span>{c.time}</span>
        </div>
        <div className="l2">
          {c.mine ? <b>Você: </b> : null}
          {c.preview}
        </div>
      </div>
    </div>
  );
}

function Event({ e, fresh, show }: { e: AtendaAgendaEvent; fresh?: boolean; show?: boolean }) {
  return (
    <div
      className={cn("ev", e.d === 0.5 && "half", fresh && "nw", fresh && show && "show")}
      style={{ "--t": e.t, "--d": e.d, "--c": e.color } as React.CSSProperties}
    >
      <b>
        {fresh ? (
          <svg viewBox="0 0 24 24" aria-label={sc.aiMark}>
            <path d={SPARKLE} />
          </svg>
        ) : null}
        {e.name}
      </b>
      <span>{e.label}</span>
    </div>
  );
}

export function AgendaScene() {
  const [s, set] = useReducer((a: S, b: Partial<S>) => ({ ...a, ...b }), INITIAL);
  const thread = useThread();

  // A moldura começa inclinada e menor e endireita conforme a rolagem desce.
  const { scrollY } = useScroll();
  const progress = useTransform(scrollY, (y) => Math.min(1, y / ((typeof window === "undefined" ? 800 : window.innerHeight) * 0.55)));
  const rotateX = useTransform(progress, [0, 1], [14, 0]);
  const scale = useTransform(progress, [0, 1], [0.9, 1]);

  const ref = useLoopWhenVisible<HTMLDivElement>(async (wait, reduce) => {
    const m = sc.script;
    await wait(900);
    set({ newConv: true });
    await wait(900);
    set({ selected: true });
    thread.push({ kind: "cli", text: m.m1, time: "14:01" });
    await wait(700);
    await iaReplies(thread, wait, m.a1, "14:01");
    await wait(400);
    set({ want: true });
    await wait(800);
    thread.push({ kind: "cli", text: m.m2, time: "14:02" });
    await wait(500);
    set({ agenda: true });
    await wait(800);
    set({ hot: true });
    await iaReplies(thread, wait, m.a2, "14:02");
    for (let i = 0; i < 3; i++) {
      set({ free: [0, 1, 2].map((k) => k <= i) });
      await wait(120);
    }
    await wait(1100);
    thread.push({ kind: "cli", text: m.m3, time: "14:02" });
    await wait(500);
    set({ free: [false, true, false] });
    await wait(150);
    set({ free: [false, false, false], booked: true });
    await wait(450);
    set({ scheduled: true });
    await iaReplies(thread, wait, m.a3, "14:02");
    await wait(500);
    set({ toast: true });
    await wait(3400);
    if (reduce) return;
    set({ toast: false, scheduled: false });
    await thread.fadeClear(wait);
    set(INITIAL);
    await wait(900);
  });

  const { agenda } = sc;
  const nc = sc.newConv;

  return (
    <div className="stage" id="produto">
      <motion.div ref={ref} className="glass frame" style={{ rotateX, scale }}>
        <div className="halo" />
        <div className={cn("app three", s.agenda && "ag")} aria-label={sc.ariaLabel} role="img">
          <Rail />
          <section className="pane list">
            <div className="top">
              <b>{app.conversations}</b>
              <div className="pills">
                <span className="pill dark">
                  {sc.pills.all} <span>{s.newConv ? 4 : 3}</span>
                </span>
                <span className="pill amber">{sc.pills.waiting}</span>
                <span className="pill">{sc.pills.unanswered}</span>
              </div>
            </div>
            <div className="grp">{sc.groups.ai}</div>
            <div className={cn("conv new", s.newConv && "show", s.selected && "sel")}>
              <div className="av">{nc.initials}</div>
              <div className="tx">
                <div className="l1">
                  {nc.name}
                  <span>{nc.now}</span>
                </div>
                <div className="l2">{s.want ? nc.previewAi : nc.preview}</div>
              </div>
              <div className="dot" style={{ opacity: s.selected ? 0 : 1 }}>
                1
              </div>
            </div>
            {sc.others.ai.map((c) => (
              <Conv key={c.name} c={c} />
            ))}
            <div className="grp" style={{ color: "var(--a-amber-fg)" }}>
              {sc.groups.waiting}
            </div>
            {sc.others.waiting.map((c) => (
              <Conv key={c.name} c={c} />
            ))}
            <div className="grp" style={{ color: "var(--a-green-fg)" }}>
              {sc.groups.team}
            </div>
            {sc.others.team.map((c) => (
              <Conv key={c.name} c={c} />
            ))}
          </section>
          <section className="pane chat">
            <ChatHead
              initials={nc.initials}
              name={nc.name}
              phone={nc.phone}
              badge={<span className={cn("agd", s.scheduled && "show")}>{sc.scheduled}</span>}
            />
            <div className={cn("want", s.want && "show")}>
              <em>{sc.wantLabel}</em>
              <span>{sc.want}</span>
            </div>
            <ThreadView items={thread.items} fading={thread.fading} />
            <Compose />
          </section>
          <section className="pane agp" aria-label={agenda.title}>
            <div className="agh">
              <b>{agenda.title}</b>
              <span>{agenda.range}</span>
            </div>
            <div className="wk">
              <div className="dh" />
              {agenda.days.map((d, i) => (
                <div key={d.dow} className={cn("dh", `d${i + 1}`, i === 3 && s.hot && "hot")}>
                  {d.dow}
                  <b>{d.n}</b>
                </div>
              ))}
              <div className="hc">
                {agenda.hours.map((h, k) => (
                  <i key={h} style={{ "--k": k } as React.CSSProperties}>
                    {h}
                  </i>
                ))}
              </div>
              {agenda.events.map((day, i) => (
                <div key={i} className={cn("dc", `d${i + 1}`, i === 3 && s.hot && "hot")}>
                  {day.map((e) => (
                    <Event key={e.label} e={e} />
                  ))}
                  {i === 3 ? (
                    <>
                      {agenda.free.map((f, k) => (
                        <div
                          key={f.label}
                          className={cn("free", s.free[k] && "show")}
                          style={{ "--t": f.t, "--d": 1 } as React.CSSProperties}
                        >
                          {f.label}
                        </div>
                      ))}
                      <Event e={agenda.booked} fresh show={s.booked} />
                    </>
                  ) : null}
                </div>
              ))}
            </div>
            <div className={cn("toast", s.toast && "show")}>
              <i />
              {sc.toast}
            </div>
          </section>
        </div>
      </motion.div>
    </div>
  );
}
