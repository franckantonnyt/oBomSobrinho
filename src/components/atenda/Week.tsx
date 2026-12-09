import { atenda } from "@/content/atenda";
import { Reveal } from "./Reveal";

const { week, control } = atenda;

/** "O que muda na sua semana": cinco cards, cada função pelo resultado. */
export function Week() {
  return (
    <div className="week">
      {week.cards.map((c, i) => (
        <Reveal key={c.title} className="glass-card tile" delay={(i % 3) * 0.08}>
          <h3>{c.title}</h3>
          <p>{c.text}</p>
        </Reveal>
      ))}
    </div>
  );
}

/** "Você no controle": as duas garantias, antes do preço. */
export function Control() {
  return (
    <div className="ctrl">
      {control.lines.map((l, i) => (
        <Reveal key={l} className="glass-card" delay={i * 0.08}>
          {l}
        </Reveal>
      ))}
    </div>
  );
}
