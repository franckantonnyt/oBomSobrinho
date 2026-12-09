"use client";

import type { ReactNode, Ref } from "react";
import { atenda } from "@/content/atenda";
import { iaReplies, useLoopWhenVisible, useThread, type ThreadItem } from "@/lib/useScene";
import { cn } from "@/lib/cn";
import { ThreadView } from "./AppParts";

const { compare } = atenda;

/** "Hoje": a mensagem automática responde e a pessoa fica esperando. Parado, já no estado final. */
const TODAY: ThreadItem[] = compare.today.messages.map((m, id) => ({ ...m, id }));

/** Moldura de um dos dois painéis: vidro, tela do app e o rótulo no topo. */
function Panel({
  label,
  aria,
  delay,
  on,
  innerRef,
  children,
}: {
  label: string;
  aria: string;
  delay: string;
  on?: boolean;
  innerRef?: Ref<HTMLDivElement>;
  children: ReactNode;
}) {
  return (
    <div className="glass frame cmp-box" style={{ transitionDelay: delay }}>
      <div ref={innerRef} className="app cmp-app" role="img" aria-label={aria}>
        <section className="pane chat">
          <div className={cn("cmp-h", on && "cmp-h-on")}>{label}</div>
          {children}
        </section>
      </div>
    </div>
  );
}

function TodayPanel() {
  const t = compare.today;
  return (
    <Panel label={t.label} aria={t.aria} delay="1.2s">
      <ThreadView items={TODAY} fading={false} />
      <p className="cmp-note">{t.note}</p>
    </Panel>
  );
}

/** "Com o Atenda": as 4 mensagens entram em sequência e a cena termina em "Marcado". Em loop só enquanto visível. */
function WithAtendaPanel() {
  const w = compare.withAtenda;
  const thread = useThread();
  const ref = useLoopWhenVisible<HTMLDivElement>(async (wait, reduce) => {
    const [ask, offer, pick, done] = w.messages;
    await wait(700);
    thread.push({ kind: "cli", text: ask.text, time: ask.time });
    await wait(800);
    await iaReplies(thread, wait, offer.text, offer.time);
    await wait(1200);
    thread.push({ kind: "cli", text: pick.text, time: pick.time });
    await wait(800);
    await iaReplies(thread, wait, done.text, done.time);
    await wait(4200);
    if (reduce) return;
    await thread.fadeClear(wait);
    await wait(600);
  });

  return (
    <Panel label={w.label} aria={w.aria} delay="1.35s" on innerRef={ref}>
      <ThreadView items={thread.items} fading={thread.fading} />
    </Panel>
  );
}

export function Compare() {
  return (
    <div className="cmp">
      <p className="cmp-cap rise" style={{ transitionDelay: "1.1s" }}>
        {compare.caption}
      </p>
      <div className="cmp-grid">
        <TodayPanel />
        <WithAtendaPanel />
      </div>
    </div>
  );
}
