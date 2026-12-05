"use client";

import { useState } from "react";
import { atenda } from "@/content/atenda";
import { iaTypes, useLoopWhenVisible, useThread } from "@/lib/useScene";
import { cn } from "@/lib/cn";
import { ChatHead, Compose, ThreadView } from "./AppParts";
import { Reveal } from "./Reveal";

const { teach } = atenda;

/** "Ela só responde o que você ensinou": sobe um PDF e a IA responde com o que está nele. */
export function TeachScene() {
  const thread = useThread();
  const [doc, setDoc] = useState({ shown: false, sending: false, done: false, lit: false });
  const [horaLit, setHoraLit] = useState(false);

  const ref = useLoopWhenVisible<HTMLDivElement>(async (wait, reduce) => {
    const sc = teach.script;
    await wait(700);
    setDoc((d) => ({ ...d, shown: true }));
    setDoc((d) => ({ ...d, sending: true }));
    await wait(900);
    setDoc((d) => ({ ...d, done: true }));
    await wait(900);
    thread.push({ kind: "cli", text: sc.q1, time: "10:12" });
    await wait(900);
    setHoraLit(true);
    await iaTypes(thread, wait, reduce, sc.a1, "10:12");
    await wait(1700);
    setHoraLit(false);
    thread.push({ kind: "cli", text: sc.q2, time: "10:13" });
    await wait(800);
    setDoc((d) => ({ ...d, lit: true }));
    thread.push({ kind: "sys", tone: "lilac", text: sc.consulted });
    await wait(900);
    await iaTypes(thread, wait, reduce, sc.a2, "10:13");
    await wait(3600);
    if (reduce) return;
    setDoc((d) => ({ ...d, lit: false }));
    await thread.fadeClear(wait);
    setDoc({ shown: false, sending: false, done: false, lit: false });
    await wait(600);
  });

  const k = teach.know;
  const c = teach.customer;
  return (
    <div className="teach" ref={ref}>
      <Reveal className="glass">
        <div className="app know" aria-label={teach.ariaKnow} role="img">
          <section className="pane">
            <h4>{k.title}</h4>
            <div className="sub2">{k.sub}</div>
            <div className="tabs">
              {k.tabs.map((t, i) => (
                <span key={t} className={cn(i === 0 && "on")}>
                  {t}
                </span>
              ))}
            </div>
            <div className="det">
              {k.details.map((d) => (
                <div key={d.k} className={cn("r", d.k === "Horário" && horaLit && "lit")}>
                  <b>{d.k}</b>
                  <span>{d.v}</span>
                </div>
              ))}
            </div>
            <div className="docs">{k.docsTitle}</div>
            <div className="doc">
              <span className="fi">PDF</span>
              <div className="nm">
                {k.readyDoc.name}
                <small>{k.readyDoc.status}</small>
              </div>
              <span className="ok" style={{ opacity: 1 }}>
                {k.readyDoc.ok}
              </span>
            </div>
            <div className={cn("doc new", doc.shown && "show", doc.lit && "lit")}>
              <span className="fi">PDF</span>
              <div className="nm">
                {k.newDoc.name}
                <small>{doc.done ? k.newDoc.status : k.newDoc.sending}</small>
                <div className="bar" style={{ opacity: doc.done ? 0 : 1 }}>
                  <i style={{ width: doc.sending || doc.done ? "100%" : 0 }} />
                </div>
              </div>
              <span className="ok" style={{ opacity: doc.done ? 1 : 0 }}>
                {k.newDoc.ok}
              </span>
            </div>
          </section>
        </div>
      </Reveal>
      <Reveal className="glass" delay={0.12}>
        <div className="app know2" aria-label={teach.ariaChat} role="img">
          <section className="pane chat">
            <ChatHead initials={c.initials} name={c.name} phone={c.phone} tone={c.tone} />
            <ThreadView items={thread.items} fading={thread.fading} />
            <Compose />
          </section>
        </div>
      </Reveal>
    </div>
  );
}
