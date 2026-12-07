"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { bottlenecks as content } from "@/content/bottlenecks";
import { scrollToY } from "@/lib/smoothScroll";
import { prefersReducedMotion } from "@/lib/useScene";
import { Ico } from "@/components/ui/Ico";
import { RevealTitle } from "@/components/ui/RevealTitle";
import { Vg } from "@/components/ui/Vg";
import { WaLink } from "@/components/ui/WaLink";
import { clamp } from "@/lib/math";

const MOBILE = "(max-width: 900px)";
/** Distância entre o fim dos segmentos e o título desta seção. */
const TITLE_GAP = 120;

const bars = (hs: readonly number[]) =>
  hs.map((h, i) => <i key={i} style={{ "--h": `${h}%`, "--d": i } as CSSProperties} />);

function Skeleton({ n }: { n: number }) {
  return Array.from({ length: n }, (_, i) => <span key={i} className="sk" />);
}

function ScreenArrivals() {
  return (
    <Vg className="v3" ms={1000} hold={3}>
      <div className="flow">
        {content.screens.arrivals.map((label, k) => (
          <div key={label} className="fr" data-k={k}>
            <i className="dot" />
            <span className="sk" />
            <em>{label}</em>
          </div>
        ))}
      </div>
    </Vg>
  );
}

function ScreenSystem() {
  return (
    <Vg className="v1" one ms={1900}>
      <div className="win">
        <div className="wbar">
          <i />
          <i />
          <i />
          <div className="tabs">
            {content.screens.tabs.map((t, k) => (
              <span key={t} data-k={k}>
                {t}
              </span>
            ))}
          </div>
        </div>
        <div className="wbody">
          <div className="wside">
            <Skeleton n={4} />
          </div>
          <div className="tiles">
            <div className="tile">
              <span className="sk" />
              <div className="bars">{bars([45, 70, 55, 90, 65, 80])}</div>
            </div>
            <div className="tile">
              <span className="sk" />
              <div className="ring" />
            </div>
            <div className="tile">
              <span className="sk" />
              <div className="bars">{bars([60, 40, 85, 50, 75])}</div>
            </div>
          </div>
        </div>
      </div>
    </Vg>
  );
}

function ScreenRoutine() {
  return (
    <Vg className="v2" ms={900} hold={4}>
      <div className="list">
        {content.screens.routine.map((r, k) => (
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
  );
}

function ScreenPanel() {
  const p = content.screens.panel;
  const kpiWidth = ["78%", "46%", "20%"];
  return (
    <Vg className="v6" ms={900} hold={4}>
      <div className="win">
        <div className="wbar">
          <i />
          <i />
          <i />
          <span className="wt">{p.title}</span>
          <span className="lv">
            <b />
            {p.live}
          </span>
        </div>
        <div className="kp3">
          {p.kpis.map((label, k) => (
            <div key={label} className="kp" data-k={k}>
              <small>{label}</small>
              <span className={k === 2 ? "kv b" : "kv"}>
                <i style={{ "--w": kpiWidth[k] } as CSSProperties} />
              </span>
            </div>
          ))}
        </div>
        <div className="tile c6">
          <span className="sk" />
          <div className="bars">{bars([40, 55, 48, 70, 62, 84, 76])}</div>
        </div>
        <div className="ains" data-k={3}>
          <Ico name="spark" />
          <span>
            <b>{p.alert}</b>
            <span className="sk" />
            <span className="sk" />
          </span>
        </div>
      </div>
    </Vg>
  );
}

function ScreenMigration() {
  const m = content.screens.migration;
  const rows = [0, 1, 2, 3];
  return (
    <Vg className="v5" ms={750} hold={4}>
      <div className="mig">
        <div className="sheet">
          <div className="shh">
            <Ico name="grid" />
            {m.sheet}
          </div>
          <div className="sgrid">
            <div className="sr0">
              {m.columns.map((c) => (
                <span key={c}>{c}</span>
              ))}
            </div>
            {rows.map((k) => (
              <div key={k} className="srw" data-k={k}>
                <Skeleton n={3} />
              </div>
            ))}
          </div>
        </div>
        <div className="marr">
          <Ico name="arrow" />
        </div>
        <div className="sysb">
          <div className="shh">
            <Ico name="check" />
            {m.system}
          </div>
          <div className="srows">
            {rows.map((k) => (
              <div key={k} className="sro" data-k={k}>
                <i className="dot" />
                <span className="sk" />
                <em className="ok">
                  <Ico name="check" />
                </em>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Vg>
  );
}

const SCREENS = [ScreenArrivals, ScreenSystem, ScreenRoutine, ScreenPanel, ScreenMigration];

/** 02: título e cards por gargalo presos na tela; a rolagem vertical corre o trilho de lado.
 *  A seção sobe sozinha até o título ficar a 120px dos segmentos, em qualquer altura de tela.
 *  No celular e com movimento reduzido os cards viram uma coluna. */
export function Bottlenecks() {
  const sectionRef = useRef<HTMLElement>(null);
  const hsRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const hs = hsRef.current;
    const head = headRef.current;
    const track = trackRef.current;
    if (!section || !hs || !head || !track) return;
    const prev = section.previousElementSibling;
    const cards = Array.from(track.querySelectorAll<HTMLElement>(".hcard"));
    const tabs = Array.from(tabsRef.current?.querySelectorAll<HTMLButtonElement>("button") ?? []);
    const mobile = matchMedia(MOBILE);
    const reduce = prefersReducedMotion();
    const free = () => mobile.matches || reduce;
    let dist = 0;

    const size = () => {
      const pad = window.innerWidth < 900 ? 22 : 40;
      section.style.marginTop = "";
      track.style.setProperty("--hpad", `${Math.max(pad, (window.innerWidth - 1180) / 2 + pad)}px`);
      if (free()) {
        hs.style.height = "";
        track.style.transform = "";
        dist = 0;
        return;
      }
      dist = Math.max(0, track.scrollWidth - window.innerWidth);
      hs.style.height = `${dist + window.innerHeight}px`;
      if (prev) {
        const gap = parseFloat(getComputedStyle(prev).paddingBottom) + parseFloat(getComputedStyle(section).paddingTop) + head.offsetTop;
        section.style.marginTop = `${Math.min(0, TITLE_GAP - gap)}px`;
      }
    };

    const paint = () => {
      if (free() || !dist) return;
      const r = hs.getBoundingClientRect();
      const x = clamp(-r.top / (hs.offsetHeight - window.innerHeight)) * dist;
      track.style.transform = `translate3d(${(-x).toFixed(1)}px,0,0)`;
      const padL = parseFloat(getComputedStyle(track).paddingLeft);
      let act = 0;
      cards.forEach((c, i) => {
        const f = clamp((x + window.innerWidth * 0.5 - (c.offsetLeft - padL)) / c.offsetWidth);
        tabs[i]?.querySelector("i")?.style.setProperty("--f", f.toFixed(3));
        if (f > 0) act = i;
      });
      tabs.forEach((b, i) => b.classList.toggle("on", i === act));
    };

    const onResize = () => {
      size();
      paint();
    };
    // Aba: rola até o ponto em que o card chega na frente.
    const goTo = (i: number) => {
      if (free() || !dist) return;
      const x = cards[i].offsetLeft - parseFloat(getComputedStyle(track).paddingLeft);
      const top = hs.getBoundingClientRect().top + window.scrollY;
      scrollToY(top + Math.min(1, x / dist) * (hs.offsetHeight - window.innerHeight) + 2);
    };
    const handlers = tabs.map((b, i) => {
      const fn = () => goTo(i);
      b.addEventListener("click", fn);
      return fn;
    });

    size();
    paint();
    window.addEventListener("scroll", paint, { passive: true });
    window.addEventListener("resize", onResize);
    // As fontes mudam a altura do que vem antes e a largura do trilho.
    void document.fonts?.ready.then(onResize);
    return () => {
      window.removeEventListener("scroll", paint);
      window.removeEventListener("resize", onResize);
      tabs.forEach((b, i) => b.removeEventListener("click", handlers[i]));
    };
  }, []);

  return (
    <section ref={sectionRef} className="svcs" id="servicos">
      <div ref={hsRef} className="hs">
        <div className="hpin">
          <div ref={headRef} className="wrap hhead">
            <p className="kick rv">
              <b>{content.number}</b>
              {content.kicker}
            </p>
            <div className="split">
              <RevealTitle text={content.title} />
              <p className="lede rv">{content.lead}</p>
            </div>
          </div>
          <div ref={trackRef} className="htrack">
            {content.cards.map((c, i) => {
              const Screen = SCREENS[i];
              return (
                <article key={c.stage} className="cx hcard">
                  <div className="hc-txt">
                    <div className="htop">
                      <span className="hn" aria-hidden="true">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="hst">{c.stage}</span>
                    </div>
                    <p className="hpain">
                      <span className="x">
                        <Ico name="x" />
                      </span>
                      {c.pain}
                    </p>
                    <h3>{c.title}</h3>
                    <p>{c.text}</p>
                    <ul className="hchips">
                      {c.chips.map((chip) => (
                        <li key={chip.label} className={"ai" in chip ? "ai" : undefined}>
                          {"ai" in chip ? <Ico name="spark" /> : null}
                          {chip.label}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="hc-vis" aria-hidden="true">
                    <Screen />
                  </div>
                </article>
              );
            })}
            <article className="cx hend">
              <span className="ib">
                <Ico name="chat" />
              </span>
              <h3>{content.end.title}</h3>
              <p>{content.end.text}</p>
              <WaLink variant="premium" message={content.end.message}>
                {content.end.cta} <span className="arr">&rarr;</span>
              </WaLink>
            </article>
          </div>
          <div className="wrap">
            <div ref={tabsRef} className="htabs" aria-hidden="true">
              {content.cards.map((c, i) => (
                <button key={c.stage} type="button" tabIndex={-1}>
                  <i />
                  <span>
                    <b>{String(i + 1).padStart(2, "0")}</b>
                    {c.stage}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
