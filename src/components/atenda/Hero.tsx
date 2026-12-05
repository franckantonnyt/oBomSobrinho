import { atenda } from "@/content/atenda";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { AtendaCta, ExtLink } from "./Links";
import { AgendaScene } from "./AgendaScene";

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
      <span className="eyebrow rise" style={rise(0.15)}>
        <i />
        {hero.eyebrow}
      </span>
      <Headline />
      <p className="sub rise" style={rise(0.75)}>
        {hero.subtitle}
      </p>
      <div className="ctas rise" style={rise(0.9)}>
        <AtendaCta variant="premium">
          {hero.primaryCta} <span className="arr">&rarr;</span>
        </AtendaCta>
        <ExtLink href={buildWhatsAppUrl(hero.whatsappMessage)} className="btn btn-outline">
          {hero.secondaryCta}
        </ExtLink>
      </div>
      <div className="micro rise" style={rise(1)}>
        {hero.micro}
      </div>
      <AgendaScene />
    </header>
  );
}
