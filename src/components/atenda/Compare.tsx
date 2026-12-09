"use client";

import { useState } from "react";
import { atenda } from "@/content/atenda";
import { useLoopWhenVisible, useThread, type ThreadItem } from "@/lib/useScene";
import { cn } from "@/lib/cn";

const { compare } = atenda;

/** Dois "vistos" azuis de mensagem lida, nas mensagens do cliente. */
function Ticks() {
  return (
    <svg viewBox="0 0 26 18" aria-hidden>
      <path
        d="M1.5 9.5l4.5 4.5L14.5 4.5M9.5 13l1 1L19 4.5"
        fill="none"
        stroke="#53bdeb"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Bubble({ item }: { item: ThreadItem }) {
  if (item.kind === "sys") return null;
  const mine = item.kind === "cli";
  return (
    <div className={cn("wb", mine ? "out" : "in")}>
      {item.text}
      <span className="meta">
        {item.time}
        {mine ? <Ticks /> : null}
      </span>
    </div>
  );
}

/** Tela de WhatsApp vista do celular do cliente: o cliente em verde, à direita; a empresa em branco, à esquerda. */
function WaScreen({
  aria,
  items,
  fading,
  typing,
  dim,
  badge,
  badgeTone,
  badgeOn,
}: {
  aria: string;
  items: ThreadItem[];
  fading: boolean;
  typing: boolean;
  dim: boolean;
  badge: string;
  badgeTone: "bad" | "good";
  badgeOn: boolean;
}) {
  return (
    <div className="glass frame cmp-box">
      <div className="wam" role="img" aria-label={aria}>
        <div className="wa-h">
          <svg className="wa-back" viewBox="0 0 24 24" fill="#fff" aria-hidden>
            <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20z" />
          </svg>
          <span className="wa-av" aria-hidden>
            <svg viewBox="0 0 64 64">
              <circle cx="32" cy="25" r="11" fill="#fff" />
              <path d="M10 58c2-12 11-18 22-18s20 6 22 18z" fill="#fff" />
            </svg>
          </span>
          <div className="wa-nm">
            <b>{compare.contact}</b>
            <small>{typing ? compare.typing : compare.online}</small>
          </div>
        </div>
        <div className={cn("wa-body", dim && "dim")}>
          <div className={cn("wa-thread", fading && "fading")}>
            {items.map((it) => (
              <Bubble key={it.id} item={it} />
            ))}
          </div>
          <span className={cn("wa-badge", badgeTone, badgeOn && "show")}>{badge}</span>
        </div>
        <div className="wa-in" aria-hidden>
          <span className="fld">{compare.field}</span>
          <span className="mic" />
        </div>
      </div>
    </div>
  );
}

/** As duas conversas, uma depois da outra: a pergunta é a mesma e o fim de cada lado é o contraste.
 *  Em loop só enquanto visível; com movimento reduzido mostra os dois estados finais. */
export function Compare() {
  const today = useThread();
  const withAtenda = useThread();
  const [typing, setTyping] = useState(false);
  const [badgeToday, setBadgeToday] = useState(false);
  const [badgeWith, setBadgeWith] = useState(false);

  const ref = useLoopWhenVisible<HTMLDivElement>(async (wait, reduce) => {
    const [q, auto, again] = compare.today.messages;
    const [, offer, pick, done] = compare.withAtenda.messages;
    // Tempos absolutos (ms) numa só linha do tempo, em sequência: primeiro o lado "Sem o Atenda" termina,
    // depois o "Com o Atenda" começa (no celular, empilhados, a ordem é a mesma: de cima para baixo).
    let t = 0;
    const at = async (ms: number) => {
      await wait(ms - t);
      t = ms;
    };

    // Começa sempre do zero: com movimento reduzido o ciclo não limpa no fim, e voltar à tela não pode duplicar as mensagens.
    today.clear();
    withAtenda.clear();
    setTyping(false);
    setBadgeToday(false);
    setBadgeWith(false);

    // Sem o Atenda: a mensagem automática responde, o cliente insiste e fica no vazio.
    await at(700);
    today.push(q);
    await at(1500);
    today.push(auto);
    await at(2700);
    today.push(again);
    await at(3600);
    setBadgeToday(true); // o painel escurece e o selo vermelho cai

    // Com o Atenda: oferece horários e marca.
    await at(5000);
    withAtenda.push(q);
    await at(5800);
    setTyping(true);
    await at(6800);
    setTyping(false);
    withAtenda.push(offer);
    await at(7800);
    withAtenda.push(pick);
    await at(8300);
    setTyping(true);
    await at(9300);
    setTyping(false);
    withAtenda.push(done);
    await at(9900);
    setBadgeWith(true);
    await at(14500);
    if (reduce) return;
    await Promise.all([today.fadeClear(wait), withAtenda.fadeClear(wait)]);
    setBadgeToday(false);
    setBadgeWith(false);
    await wait(500);
  });

  return (
    <div className="cmp">
      <p className="cmp-cap rise" style={{ transitionDelay: "1.1s" }}>
        {compare.caption}
      </p>
      <div className="cmp-grid" ref={ref}>
        <div className="cmp-col">
          <div className="cmp-h">{compare.today.label}</div>
          <WaScreen
            aria={compare.today.aria}
            items={today.items}
            fading={today.fading}
            typing={false}
            dim={badgeToday}
            badge={compare.today.badge}
            badgeTone="bad"
            badgeOn={badgeToday}
          />
        </div>
        <div className="cmp-col">
          <div className="cmp-h cmp-h-on">{compare.withAtenda.label}</div>
          <WaScreen
            aria={compare.withAtenda.aria}
            items={withAtenda.items}
            fading={withAtenda.fading}
            typing={typing}
            dim={false}
            badge={compare.withAtenda.badge}
            badgeTone="good"
            badgeOn={badgeWith}
          />
        </div>
      </div>
    </div>
  );
}
