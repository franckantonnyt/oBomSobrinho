"use client";

import { Fragment, useId, useState } from "react";
import { atenda } from "@/content/atenda";
import {
  estimateLoss,
  formatBRL,
  maskDigits,
  maskTicket,
  parsePeople,
  parseTicket,
  type Period,
  type Share,
} from "@/lib/calculadora";
import { AtendaCta, ExtLink } from "./Links";
import { Reveal } from "./Reveal";

const { calc, plans } = atenda;
const { result: txt, hints } = calc;

/** Cada valor em reais numa peça só: a linha pode quebrar entre palavras, nunca entre "R$" e o número. */
function Money({ text }: { text: string }) {
  return text.split(/(R\$ [\d.]+)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="nb">
        {part}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

/** O plano mais barato, que a linha "a partir de" mostra ao lado do resultado. */
const FROM_PRICE = Math.min(...plans.items.map((p) => p.price));

function Choice<K extends string>({
  labelId,
  options,
  value,
  onChange,
}: {
  labelId: string;
  options: { key: K; label: string }[];
  value: K;
  onChange: (k: K) => void;
}) {
  return (
    <div className="seg" role="group" aria-labelledby={labelId}>
      {options.map((o) => (
        <button key={o.key} type="button" aria-pressed={value === o.key} onClick={() => onChange(o.key)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Calculadora de quanto a empresa pode estar deixando de faturar. Conta em `lib/calculadora.ts`. */
export function Calculator() {
  const id = useId();
  const d = calc.defaults;
  const [people, setPeople] = useState(String(d.people));
  const [period, setPeriod] = useState<Period>(d.period);
  const [share, setShare] = useState<Share>(d.share);
  const [ticket, setTicket] = useState(maskTicket(String(d.ticket)));

  const peopleN = parsePeople(people);
  const ticketN = parseTicket(ticket);
  const peopleBad = peopleN === null;
  const ticketBad = ticketN === null;

  const est = peopleN !== null && ticketN !== null ? estimateLoss({ people: peopleN, period, share, ticket: ticketN }) : null;
  const waiting = peopleBad || ticketBad ? hints.waiting : est ? null : hints.tooFew;

  return (
    <>
      <Reveal className="glass calc">
        <div className="calc-in">
          <div className="calc-q">
            <div className="cf">
              <label htmlFor={`${id}-people`} id={`${id}-q1`}>
                {calc.q1}
              </label>
              <div className="row">
                <input
                  id={`${id}-people`}
                  className="num"
                  inputMode="numeric"
                  autoComplete="off"
                  value={people}
                  aria-invalid={peopleBad}
                  aria-describedby={peopleBad ? `${id}-people-hint` : undefined}
                  onChange={(e) => setPeople(maskDigits(e.target.value))}
                />
                <Choice labelId={`${id}-q1`} options={calc.periods} value={period} onChange={setPeriod} />
              </div>
              {peopleBad ? (
                <p className="hint" id={`${id}-people-hint`}>
                  {hints.people}
                </p>
              ) : null}
            </div>

            <div className="cf">
              <span className="lab" id={`${id}-q2`}>
                {calc.q2}
              </span>
              <Choice labelId={`${id}-q2`} options={calc.shares} value={share} onChange={setShare} />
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
                onChange={(e) => setTicket(maskTicket(e.target.value))}
              />
              {ticketBad ? (
                <p className="hint" id={`${id}-ticket-hint`}>
                  {hints.ticket}
                </p>
              ) : null}
            </div>
          </div>

          <div className="cres" aria-live="polite">
            {est ? (
              <>
                <p className="lead">{txt.lead}</p>
                <p className="big">
                  <Money text={txt.month(formatBRL(est.monthLow), formatBRL(est.monthHigh))} />
                </p>
                <p className="cl">{txt.clients(est.clientsLow, est.clientsHigh)}</p>
                <div className="vs">
                  <span>{txt.yearLabel}</span>
                  <b>
                    <Money text={txt.year(formatBRL(est.yearLow), formatBRL(est.yearHigh))} />
                  </b>
                </div>
                <div className="vs">
                  <span>{txt.costLabel}</span>
                  <b>
                    <Money text={txt.cost(formatBRL(FROM_PRICE))} />
                  </b>
                </div>
              </>
            ) : (
              <p className="empty">{waiting}</p>
            )}
            <div className="go">
              <AtendaCta variant="premium">{txt.cta}</AtendaCta>
            </div>
            {est ? <p className="disc">{txt.disclaimer}</p> : null}
          </div>
        </div>
      </Reveal>

      <Reveal className="srcs">
        {calc.sources.map((s) => (
          <p key={s.href}>
            {s.text}{" "}
            <ExtLink href={s.href} className="src">
              {calc.sourceLabel} <span aria-hidden>&nearr;</span>
            </ExtLink>
          </p>
        ))}
      </Reveal>

      <Reveal as="details" className="how">
        <summary>{calc.how.summary}</summary>
        <p>{calc.how.text}</p>
      </Reveal>
    </>
  );
}
