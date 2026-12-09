"use client";

import { Fragment, useId, useState, type ChangeEvent, type CSSProperties } from "react";
import { atenda } from "@/content/atenda";
import {
  MAX_SHARE,
  MIN_SHARE,
  caretAfterMask,
  estimateLoss,
  formatBRL,
  formatBRLShort,
  maskDigits,
  maskTicket,
  parsePeople,
  parseTicket,
  stepPeople,
} from "@/lib/calculadora";
import { AtendaCta, ExtLink } from "./Links";
import { Reveal } from "./Reveal";

const { calc } = atenda;
const { result: txt, hints } = calc;

/** Cada valor em reais numa peça só: a linha pode quebrar entre palavras, nunca entre "R$" e o número. */
function Money({ text }: { text: string }) {
  return text.split(/(R\$ [\d.,]+(?: milhões| milhão| mil)?)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="nb">
        {part}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

/** Tamanho do valor grande: textos mais longos usam fonte menor, para o cartão nunca mudar de tamanho. */
const sizeTier = (text: string) => (text.length <= 10 ? "l" : text.length <= 13 ? "m" : "s");

/** Calculadora de quanto a empresa pode estar deixando de faturar. Conta em `lib/calculadora.ts`. */
export function Calculator() {
  const id = useId();
  const d = calc.defaults;
  const [people, setPeople] = useState(String(d.people));
  const [share, setShare] = useState(d.share);
  // Enquanto arrasta, o controle segue o ponteiro sem encaixar (valor contínuo); a conta e o texto usam o inteiro
  // arredondado, e ao soltar o controle assenta nele.
  const [drag, setDrag] = useState<number | null>(null);
  const shownShare = drag ?? share;
  const nudgeShare = (delta: number) => setShare((v) => Math.min(MAX_SHARE, Math.max(MIN_SHARE, v + delta)));
  const [ticket, setTicket] = useState(maskTicket(String(d.ticket)));
  // A máscara reescreve o campo e o navegador leva o cursor para o fim: devolvemos o cursor para ao lado do mesmo
  // dígito no quadro seguinte (vale também quando a tecla digitada é recusada e o valor não muda).
  const masked = (e: ChangeEvent<HTMLInputElement>, mask: (raw: string) => string) => {
    const el = e.target;
    const out = mask(el.value);
    const pos = caretAfterMask(el.value, el.selectionStart ?? el.value.length, out);
    requestAnimationFrame(() => {
      if (document.activeElement === el) el.setSelectionRange(pos, pos);
    });
    return out;
  };

  const peopleN = parsePeople(people);
  const ticketN = parseTicket(ticket);
  const peopleBad = peopleN === null;
  const ticketBad = ticketN === null;
  const est = peopleN !== null && ticketN !== null ? estimateLoss({ people: peopleN, share, ticket: ticketN }) : null;

  return (
    <Reveal className="glass calc">
      <div className="calc-in">
        <div className="calc-q">
          <p className="calc-lead">{calc.lead}</p>
          <div className="cf">
            <label htmlFor={`${id}-people`}>{calc.q1}</label>
            <div className="row">
              <div className="stp">
                <button type="button" aria-label={calc.less} onClick={() => setPeople((v) => stepPeople(v, -1))}>
                  <span aria-hidden>&minus;</span>
                </button>
                <input
                  id={`${id}-people`}
                  className="num"
                  inputMode="numeric"
                  autoComplete="off"
                  value={people}
                  aria-invalid={peopleBad}
                  aria-describedby={peopleBad ? `${id}-people-hint` : undefined}
                  onChange={(e) => setPeople(masked(e, maskDigits))}
                />
                <button type="button" aria-label={calc.more} onClick={() => setPeople((v) => stepPeople(v, 1))}>
                  <span aria-hidden>+</span>
                </button>
              </div>
              <span className="unit">{calc.perDay}</span>
            </div>
            {peopleBad ? (
              <p className="hint" id={`${id}-people-hint`}>
                {hints.people}
              </p>
            ) : null}
          </div>

          <div className="cf">
            <label htmlFor={`${id}-share`}>{calc.q2}</label>
            <p className="help" id={`${id}-share-help`}>
              {calc.q2Help}
            </p>
            <div className="row">
              <input
                id={`${id}-share`}
                className="rng"
                aria-describedby={`${id}-share-help`}
                type="range"
                min={MIN_SHARE}
                max={MAX_SHARE}
                step="any"
                value={shownShare}
                aria-valuetext={calc.shareValue(share)}
                style={{ "--p": `${((shownShare - MIN_SHARE) / (MAX_SHARE - MIN_SHARE)) * 100}%` } as CSSProperties}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setDrag(v);
                  setShare(Math.round(v));
                }}
                onPointerUp={() => setDrag(null)}
                onPointerCancel={() => setDrag(null)}
                onBlur={() => setDrag(null)}
                onKeyDown={(e) => {
                  // Teclado: de 1 em 1 (sem o passo "any", o navegador escolheria o tamanho do passo).
                  const delta = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
                  if (delta !== undefined) nudgeShare(delta);
                  else if (e.key === "Home") setShare(MIN_SHARE);
                  else if (e.key === "End") setShare(MAX_SHARE);
                  else return;
                  e.preventDefault();
                  setDrag(null);
                }}
              />
              <output className="rng-val" htmlFor={`${id}-share`}>
                {calc.shareValue(share)}
              </output>
            </div>
          </div>

          <div className="cf">
            <label htmlFor={`${id}-ticket`}>{calc.q3}</label>
            <input
              id={`${id}-ticket`}
              className="num money"
              inputMode="numeric"
              autoComplete="off"
              value={ticket}
              aria-invalid={ticketBad}
              aria-describedby={ticketBad ? `${id}-ticket-hint` : undefined}
              onChange={(e) => setTicket(masked(e, maskTicket))}
            />
            {ticketBad ? (
              <p className="hint" id={`${id}-ticket-hint`}>
                {hints.ticket}
              </p>
            ) : null}
          </div>
        </div>

        <div className="cres">
          {/* Só os valores são anunciados: o botão e as fontes ficam fora da região viva. */}
          <div className="amounts" aria-live="polite" aria-atomic="true">
            {est ? (
              <>
                <p className="lead">{txt.label}</p>
                <p className="big" data-len={sizeTier(formatBRLShort(est.year))}>
                  <Money text={formatBRLShort(est.year)} />
                </p>
                <p className="mo">
                  <Money text={txt.month(formatBRL(est.month))} />
                </p>
              </>
            ) : (
              <p className="empty">{hints.waiting}</p>
            )}
          </div>
          <div className="go">
            <AtendaCta variant="premium">{txt.cta}</AtendaCta>
          </div>
          <div className="srcs">
            {calc.sources.map((s) => (
              <p key={s.href}>
                {s.text}{" "}
                <ExtLink href={s.href} className="src">
                  {s.name} <span aria-hidden>{"↗"}</span>
                </ExtLink>
              </p>
            ))}
          </div>
        </div>
      </div>
    </Reveal>
  );
}
