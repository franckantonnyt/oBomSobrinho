"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { atenda } from "@/content/atenda";
import { SceneStopped, createClock, prefersReducedMotion, useThread } from "@/lib/useScene";
import { cn } from "@/lib/cn";
import { ChatHead, Compose, ThreadView } from "./AppParts";
import { Reveal } from "./Reveal";

const { call } = atenda;

type Phone = { notif: boolean; press: boolean; mob: boolean; typed: string; send: "idle" | "press" | "done" };
const PHONE0: Phone = { notif: false, press: false, mob: false, typed: "", send: "idle" };

/** "E te chama quando precisa": cena curta em 5 passos, e o visitante pode pular para um deles. */
export function CallScene() {
  const thread = useThread();
  const [step, setStep] = useState(0);
  const [phone, setPhone] = useState<Phone>(PHONE0);
  const rootRef = useRef<HTMLDivElement>(null);
  const ctl = useRef<{ goto: (n: number) => void }>({ goto: () => {} });
  const { push, update, clear, fadeClear } = thread;

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const reduce = prefersReducedMotion();
    const clock = createClock(reduce);
    const { wait } = clock;
    const sc = call.script;
    let cur = 0;
    let token = 0;
    let running = false;
    let visible = false;
    let hold: ReturnType<typeof setTimeout> | undefined;

    // Estado instantâneo de um passo (usado ao clicar e no modo reduzido).
    const instant = (n: number) => {
      clear();
      if (n >= 1) push({ kind: "cli", text: sc.question, time: "14:02" });
      if (n >= 2) {
        push({ kind: "ia", text: sc.holding, time: "14:02" });
        push({ kind: "sys", tone: "amber", text: sc.opened });
      }
      setPhone({
        notif: n >= 3,
        press: false,
        mob: n >= 4,
        typed: n >= 4 ? sc.guidance : "",
        send: n >= 4 ? "done" : "idle",
      });
      if (n >= 5) {
        push({ kind: "ia", text: sc.answer, time: "14:04" });
        push({ kind: "sys", tone: "green", text: sc.resolved });
      }
      cur = n;
      setStep(n);
    };

    // Cada execução tem o seu `wait`: depois de um clique (token novo) qualquer espera
    // pendente da execução antiga rejeita e ela para sem mexer mais na tela.
    type W = (ms: number) => Promise<void>;
    const guarded = (tk: number): W => async (ms) => {
      await wait(ms);
      if (tk !== token) throw new SceneStopped();
    };

    const quickIA = async (w: W, text: string, time: string) => {
      const id = push({ kind: "ia", text: "", typing: true });
      await w(650);
      update(id, { text, typing: false, time });
    };

    const play = async (n: number, w: W) => {
      setStep(n);
      cur = n;
      if (n === 1) {
        push({ kind: "cli", text: sc.question, time: "14:02" });
        await w(1400);
      }
      if (n === 2) {
        await quickIA(w, sc.holding, "14:02");
        await w(300);
        push({ kind: "sys", tone: "amber", text: sc.opened });
        await w(1200);
      }
      if (n === 3) {
        setPhone((p) => ({ ...p, notif: true }));
        await w(1800);
      }
      if (n === 4) {
        setPhone((p) => ({ ...p, press: true }));
        await w(180);
        setPhone((p) => ({ ...p, press: false, mob: true }));
        await w(450);
        for (let i = 2; i <= sc.guidance.length + 1; i += 2) {
          setPhone((p) => ({ ...p, typed: sc.guidance.slice(0, i) }));
          await w(22);
        }
        await w(250);
        setPhone((p) => ({ ...p, send: "press" }));
        await w(160);
        setPhone((p) => ({ ...p, send: "done" }));
        await w(650);
      }
      if (n === 5) {
        await quickIA(w, sc.answer, "14:04");
        await w(300);
        push({ kind: "sys", tone: "green", text: sc.resolved });
        await w(3600);
      }
    };

    const run = async () => {
      if (running || reduce) return;
      running = true;
      const tk = ++token;
      const w = guarded(tk);
      try {
        while (visible && tk === token) {
          if (cur >= 5) {
            await fadeClear(w);
            instant(0);
            await w(350);
          }
          await play(cur + 1, w);
        }
      } catch (e) {
        if (!(e instanceof SceneStopped)) throw e;
      } finally {
        if (tk === token) running = false;
      }
    };

    ctl.current.goto = (n) => {
      token++;
      running = false;
      instant(n);
      clearTimeout(hold);
      hold = setTimeout(() => void run(), 3500);
    };

    if (reduce) instant(5);
    const io = new IntersectionObserver(
      (es) => {
        visible = es[0].isIntersecting;
        if (visible) void run();
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => {
      clock.stop();
      clearTimeout(hold);
      io.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const goto = useCallback((n: number) => ctl.current.goto(n), []);
  const c = call.customer;

  return (
    <>
      <div className="call" ref={rootRef}>
        <Reveal className="glass frame2">
          <div className="app one" aria-label={call.ariaChat} role="img">
            <section className="pane chat">
              <ChatHead initials={c.initials} name={c.name} phone={c.phone} tone={c.tone} />
              <ThreadView items={thread.items} fading={thread.fading} />
              <Compose />
            </section>
          </div>
        </Reveal>
        <Reveal delay={0.15}>
          <div className="phone" aria-label={call.ariaPhone} role="img">
            <div className="screen">
              <div className="island" />
              <div className="lock" style={{ opacity: phone.mob ? 0 : 1, filter: phone.mob ? "blur(6px)" : "none" }}>
                <div className="hour">{call.clock}</div>
                <div className="lbl">{atenda.app.business}</div>
                <div className={cn("notif", phone.notif && "show", phone.press && "press")}>
                  <div className="row">
                    <span className="ic">
                      <svg viewBox="0 0 24 24" aria-hidden>
                        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z" />
                      </svg>
                    </span>
                    <span>{call.notif.app}</span>
                    <span>{call.notif.now}</span>
                  </div>
                  <b>{call.notif.title}</b>
                  <p>{call.notif.body}</p>
                </div>
              </div>
              <div className={cn("mob", phone.mob && "show")}>
                <div className="ttl">{call.mob.title}</div>
                <div className="card">
                  <div className="who">
                    {call.mob.who}
                    <span>{call.mob.now}</span>
                  </div>
                  {call.mob.summary}
                  <br />
                  <span className="tag">{call.mob.tag}</span>
                </div>
                <label>{call.mob.label}</label>
                <div className="field">
                  <span>{phone.typed}</span>
                  <span className="caret" />
                </div>
                <div className={cn("send", phone.send === "press" && "press", phone.send === "done" && "done")}>
                  {phone.send === "done" ? call.mob.sent : call.mob.send}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      <div className="progress" role="group" aria-label="Passos">
        {call.steps.map((label, i) => (
          <button
            key={label}
            type="button"
            className={cn("st", step === i + 1 && "on", step > i + 1 && "done")}
            aria-current={step === i + 1 ? "step" : undefined}
            onClick={() => goto(i + 1)}
          >
            <i />
            {label}
          </button>
        ))}
      </div>
      <p className="hint2">{call.hint}</p>
    </>
  );
}
