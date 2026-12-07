"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ai } from "@/content/ai";
import { cn } from "@/lib/cn";
import { prefersReducedMotion } from "@/lib/useScene";
import { Ico } from "@/components/ui/Ico";
import { RevealTitle } from "@/components/ui/RevealTitle";

const SEGMENTS = ai.segments;
/** Tempo entre um achado e o seguinte, e entre uma ação e a seguinte (ms). */
const INSIGHT_MS = 650;
const ACTION_MS = 450;
/** Tempo que o quadro fica parado no estado final antes de passar para a aba seguinte. */
const HOLD_MS = 3800;

type View = { tab: number; insights: number; actions: number };

/** 03: abas por segmento. Em cada uma a IA levanta os achados e o sistema já age.
 *  O quadro tem a altura da maior aba e não muda de tamanho ao trocar. As ações ficam
 *  invisíveis até entrar. O ciclo só roda com o quadro na tela. */
export function AiSection() {
  const boxRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const select = useRef<(tab: number) => void>(() => {});
  const [view, setView] = useState<View>({ tab: 0, insights: 0, actions: 0 });
  const [running, setRunning] = useState(false);
  // Barra da aba atual: `f` é o quanto encheu e `d` a duração da animação.
  const [fill, setFill] = useState({ f: 0, d: 0 });

  // O quadro ganha a altura da maior aba: mede todas empilhadas, invisíveis, e fixa o maior valor.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const panes = Array.from(stage.querySelectorAll<HTMLElement>(".aipane"));
    const fit = () => {
      stage.style.height = "";
      panes.forEach((p) => {
        p.style.position = "relative";
        p.style.visibility = "hidden";
        p.style.display = "grid";
      });
      const h = Math.max(...panes.map((p) => p.offsetHeight));
      panes.forEach((p) => {
        p.style.position = "";
        p.style.visibility = "";
        p.style.display = "";
      });
      stage.style.height = `${h}px`;
    };
    fit();
    window.addEventListener("resize", fit);
    void document.fonts?.ready.then(fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const reduce = prefersReducedMotion();
    let timers: ReturnType<typeof setTimeout>[] = [];
    let visible = false;
    let started = false;
    let cur = 0;
    const later = (fn: () => void, ms: number) => void timers.push(setTimeout(fn, ms));
    const stop = () => {
      timers.forEach(clearTimeout);
      timers = [];
    };
    const showFinal = (tab: number) => {
      cur = tab;
      setView({ tab, insights: SEGMENTS[tab].insights.length, actions: SEGMENTS[tab].actions.length });
      setFill({ f: 1, d: 300 });
    };
    const play = (tab: number) => {
      stop();
      cur = tab;
      const seg = SEGMENTS[tab];
      setView({ tab, insights: 0, actions: 0 });
      setRunning(true);
      setFill({ f: 0, d: 0 });
      let t = 450;
      seg.insights.forEach((_, k) => {
        later(() => setView((v) => ({ ...v, insights: k + 1 })), t);
        t += INSIGHT_MS;
      });
      t += 250;
      seg.actions.forEach((_, k) => {
        later(() => setView((v) => ({ ...v, actions: k + 1 })), t);
        t += ACTION_MS;
      });
      later(() => setRunning(false), t + 200);
      const total = t + HOLD_MS;
      later(() => setFill({ f: 1, d: total }), 20);
      later(() => visible && play((cur + 1) % SEGMENTS.length), total);
    };
    select.current = (tab) => (reduce ? (stop(), showFinal(tab)) : play(tab));

    if (reduce) {
      showFinal(0);
      return;
    }
    const io = new IntersectionObserver(
      (es) => {
        visible = es[0].isIntersecting;
        if (visible && !started) {
          started = true;
          play(0);
        } else if (visible && !timers.length) play(cur);
        else if (!visible && started) {
          stop();
          setRunning(false);
          showFinal(cur);
        }
      },
      { threshold: 0.35 },
    );
    io.observe(box);
    return () => {
      stop();
      io.disconnect();
    };
  }, []);

  return (
    <section className="sec ai" id="ia">
      <div className="wrap">
        <p className="kick rv">
          <b>{ai.number}</b>
          {ai.kicker}
        </p>
        <div className="split">
          <RevealTitle text={ai.title} />
          <p className="lede rv">{ai.lead}</p>
        </div>

        <div ref={boxRef} className="cx aibox rv" data-run={running ? "" : undefined}>
          <div className="aitop">
            <div className="aitabs" role="tablist" aria-label={ai.tabsLabel}>
              {SEGMENTS.map((s, i) => {
                const on = view.tab === i;
                return (
                  <button
                    key={s.tab}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    className={on ? "on" : undefined}
                    style={{ "--f": on ? fill.f : 0, "--d": on ? `${fill.d}ms` : "300ms" } as CSSProperties}
                    onClick={() => select.current(i)}
                  >
                    <i />
                    {s.tab}
                  </button>
                );
              })}
            </div>
            <span className="aiex">{ai.illustrative}</span>
          </div>
          <div ref={stageRef} className="aistage">
            {SEGMENTS.map((s, i) => {
              const on = view.tab === i;
              return (
                <div key={s.tab} className={cn("aipane", on && "on")} role="tabpanel" aria-hidden={!on}>
                  <div className="aicol">
                    <p className="aih">
                      <Ico name="spark" />
                      {ai.foundLabel}
                    </p>
                    {s.insights.map(([tone, label, text, context], k) => (
                      <div key={label} className={cn("ins", `t-${tone}`, on && k < view.insights && "in")}>
                        <span className="tg2">{label}</span>
                        <b>{text}</b>
                        <small>{context}</small>
                      </div>
                    ))}
                  </div>
                  <div className="aimid" aria-hidden="true">
                    <span className="wire2">
                      <i />
                    </span>
                    <span className="brain">
                      <Ico name="spark" />
                    </span>
                    <span className="wire2">
                      <i />
                    </span>
                  </div>
                  <div className="aicol">
                    <p className="aih">
                      <Ico name="check" />
                      {ai.doneLabel}
                    </p>
                    {s.actions.map(([label, state], k) => (
                      <div key={label} className={cn("act", on && k < view.actions && "in")}>
                        <em className="ok">
                          <Ico name="check" />
                        </em>
                        <b>{label}</b>
                        <small>{state}</small>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="aipil rv">
          {ai.pillars.map((p) => (
            <div key={p.title}>
              <b>{p.title}</b>
              <span>{p.text}</span>
            </div>
          ))}
        </div>
        <p className="ainote rv">{ai.note}</p>
      </div>
    </section>
  );
}
