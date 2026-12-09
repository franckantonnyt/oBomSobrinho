import { atenda } from "@/content/atenda";
import { AtendaCta } from "./Links";
import { Compare } from "./Compare";

const { hero } = atenda;

const STEP = 0.07;

/** Título que sobe palavra por palavra quando a página termina de carregar (`.ready` no wrapper). */
function Headline() {
  const lead = hero.titleLead.split(" ");
  const words = [...lead.map((w) => ({ w, hl: false })), { w: hero.titleAccent, hl: true }];
  return (
    <h1>
      {words.map(({ w, hl }, i) => (
        <span key={i}>
          <span className="w">
            <span className={hl ? "hl" : undefined} style={{ transitionDelay: `${(0.25 + i * STEP).toFixed(2)}s` }}>
              {w}
            </span>
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </h1>
  );
}

const rise = (s: number) => ({ transitionDelay: `${s}s` });

export function Hero() {
  return (
    <header className="hero">
      <Headline />
      <p className="sub rise" style={rise(0.85)}>
        {hero.subtitle}
      </p>
      <div className="ctas rise" style={rise(1)}>
        <AtendaCta variant="premium">
          {hero.primaryCta} <span className="arr">&rarr;</span>
        </AtendaCta>
        <a href="#calculadora" className="btn btn-outline">
          {hero.calcLink} <span aria-hidden>&darr;</span>
        </a>
      </div>
      <div className="micro rise" style={rise(1.1)}>
        {hero.micro}
      </div>
      <Compare />
    </header>
  );
}
