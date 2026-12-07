"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { operationFlow as content } from "@/content/operationFlow";
import { cn } from "@/lib/cn";
import { scrollToY } from "@/lib/smoothScroll";
import { prefersReducedMotion } from "@/lib/useScene";
import { Ico, type IcoName } from "@/components/ui/Ico";
import { RevealTitle } from "@/components/ui/RevealTitle";
import { Vg } from "@/components/ui/Vg";
import { clamp } from "@/lib/math";

const MOBILE = "(max-width: 900px)";
const STEPS = content.steps.length;

function SceneHead({ i }: { i: number }) {
  return (
    <div className="vhead">
      <span>{content.scenes.titles[i]}</span>
      <span>{`0${i + 1} / 0${STEPS}`}</span>
    </div>
  );
}

function Chip({ icon, name, sub }: { icon: IcoName; name: string; sub: string }) {
  return (
    <div className="chip">
      <span className="ib">
        <Ico name={icon} />
      </span>
      <span>
        <strong>{name}</strong>
        <small>{sub}</small>
      </span>
    </div>
  );
}

/** 05: diagrama em camadas com o fio enchendo pela rolagem e, abaixo, os 5 passos presos na tela
 *  (uma mini tela por passo). No celular os passos viram lista com a explicação aberta. */
export function OperationFlow() {
  const diaRef = useRef<HTMLDivElement>(null);
  const scrollyRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [live, setLive] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [reduced, setReduced] = useState(false);
  const scenes = content.scenes;

  useEffect(() => {
    const dia = diaRef.current;
    const scrolly = scrollyRef.current;
    if (!dia || !scrolly) return;
    const wire = dia.querySelector<HTMLElement>(".wire");
    const mq = matchMedia(MOBILE);
    const reduce = prefersReducedMotion();
    setReduced(reduce);
    setMobile(mq.matches);
    const io = new IntersectionObserver((es) => setLive(es[0].isIntersecting), { threshold: 0 });
    io.observe(dia);

    const paint = () => {
      const vh = window.innerHeight;
      const dr = dia.getBoundingClientRect();
      wire?.style.setProperty("--p", reduce ? "1" : clamp((vh * 0.8 - dr.top) / (dr.height + vh * 0.2)).toFixed(3));
      if (mq.matches || reduce) return;
      const sr = scrolly.getBoundingClientRect();
      const p = clamp(-sr.top / (sr.height - vh));
      setStep(Math.min(STEPS - 1, Math.floor(p * STEPS * 0.999)));
    };
    const onResize = () => {
      setMobile(mq.matches);
      paint();
    };
    paint();
    window.addEventListener("scroll", paint, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", paint);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // Clicar num passo rola até o ponto em que ele fica na frente.
  const goTo = (i: number) => {
    const scrolly = scrollyRef.current;
    if (!scrolly || mobile || reduced) return;
    const top = scrolly.getBoundingClientRect().top + window.scrollY;
    scrollToY(top + (scrolly.offsetHeight - window.innerHeight) * ((i + 0.5) / STEPS));
  };

  // Lista aberta quando não há palco (celular e movimento reduzido).
  const listOpen = mobile || reduced;

  return (
    <section className={cn("sec op", live && "live")} id="op">
      <div className="wrap">
        <p className="kick rv">
          <b>{content.number}</b>
          {content.kicker}
        </p>
        <div className="split">
          <RevealTitle text={content.title} />
          <p className="lede rv">{content.lead}</p>
        </div>

        <div className="cx canvas rv">
          <div ref={diaRef} className="dia">
            <div className="wire" aria-hidden="true">
              <i />
              <b />
            </div>
            <div className="tier ent rv" style={{ transitionDelay: "0s" }}>
              <span className="tl">{content.entryLabel}</span>
              {content.entries.map((e) => (
                <Chip key={e.name} icon={e.icon} name={e.name} sub={e.sub} />
              ))}
            </div>
            <div className="tier rv" style={{ transitionDelay: ".12s" }}>
              <div className="core">
                <span className="ib">
                  <Ico name="spark" />
                </span>
                <strong>{content.core.name}</strong>
                <small>
                  {content.core.before}
                  <b>{content.core.strong}</b>
                </small>
              </div>
            </div>
            <div className="tier rv" style={{ transitionDelay: ".24s" }}>
              <span className="tl">{content.destLabel}</span>
              {content.destinations.map((e) => (
                <Chip key={e.name} icon={e.icon} name={e.name} sub={e.sub} />
              ))}
            </div>
            <div className="tier rv" style={{ transitionDelay: ".36s" }}>
              <div className="loop">
                <Ico name="check" />
                <span>
                  <strong>{content.loop.title}</strong>
                  <br />
                  <small>{content.loop.text}</small>
                </span>
              </div>
            </div>
          </div>
        </div>

        <div ref={scrollyRef} className="scrolly">
          <div className="pin">
            <div>
              <p className="kick">{content.stepsLabel}</p>
              <ol className="steps5">
                {content.steps.map((s, i) => (
                  <li
                    key={s.name}
                    className={cn((listOpen || i === step) && "on")}
                    tabIndex={0}
                    aria-current={i === step ? "step" : undefined}
                    onClick={() => goTo(i)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        goTo(i);
                      }
                    }}
                  >
                    <span className="sn">{String(i + 1).padStart(2, "0")}</span>
                    <strong>{s.name}</strong>
                    <small>
                      <span>{s.text}</span>
                    </small>
                  </li>
                ))}
              </ol>
            </div>
            <div className="cx stage" aria-hidden="true">
              <div className="bar3">
                <i style={{ "--p": `${((step + 1) / STEPS) * 100}%` } as CSSProperties} />
              </div>

              <div className={cn("scene", step === 0 && "on")}>
                <Vg ms={700} hold={4} active={step === 0}>
                  <SceneHead i={0} />
                  <div className="chs">
                    {scenes.inbox.channels.map((c, k) => (
                      <span key={c} data-k={k}>
                        <Ico name={(["chat", "ig", "call", "globe"] as const)[k]} />
                        {c}
                      </span>
                    ))}
                  </div>
                  <div className="inbox">
                    {scenes.inbox.messages.map((m, k) => (
                      <div key={m} className="msg" data-k={k}>
                        <em>{m}</em>
                        <span className="sk" />
                        <span className="sk" />
                      </div>
                    ))}
                  </div>
                </Vg>
              </div>

              <div className={cn("scene", step === 1 && "on")}>
                <Vg ms={1300} hold={2} active={step === 1}>
                  <SceneHead i={1} />
                  <div className="scan">
                    <span className="sk" />
                    <span className="sk" />
                    <span className="sk" />
                    <i className="ln2" />
                  </div>
                  <div className="tagline">
                    <span className="pill" data-k={1}>
                      <em className="ok">
                        <Ico name="check" />
                      </em>
                      {scenes.qualify.pill}
                    </span>
                  </div>
                </Vg>
              </div>

              <div className={cn("scene", step === 2 && "on")}>
                <Vg ms={800} hold={3} active={step === 2}>
                  <SceneHead i={2} />
                  <div className="lanes">
                    {scenes.place.lanes.map((l, k) => (
                      <div key={l.label} className="lane">
                        <b>
                          <Ico name={l.icon} />
                          {l.label}
                        </b>
                        {k < 2 ? <span className="card3 old" /> : null}
                        <span className="card3" data-k={k} />
                      </div>
                    ))}
                  </div>
                </Vg>
              </div>

              <div className={cn("scene", step === 3 && "on")}>
                <Vg ms={750} hold={4} active={step === 3}>
                  <SceneHead i={3} />
                  <div className="list">
                    {scenes.run.map((r, k) => (
                      <div key={r.label} className="it" data-k={k}>
                        <Ico name={r.icon} />
                        <span>{r.label}</span>
                        <em className="ok">
                          <Ico name="check" />
                        </em>
                      </div>
                    ))}
                  </div>
                </Vg>
              </div>

              <div className={cn("scene", step === 4 && "on")}>
                <Vg ms={1000} hold={3} active={step === 4}>
                  <SceneHead i={4} />
                  <div className="toast" data-k={0}>
                    <span className="av" />
                    <span>
                      <strong>{scenes.team.toast}</strong>
                      <span className="sk" />
                    </span>
                    <span className="ib" style={{ marginLeft: "auto" }}>
                      <Ico name="bell" />
                    </span>
                  </div>
                  <div className="ctx" data-k={1}>
                    <span className="lb2">{scenes.team.context}</span>
                    <span className="sk" />
                    <span className="sk" />
                    <span className="sk" />
                  </div>
                </Vg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
