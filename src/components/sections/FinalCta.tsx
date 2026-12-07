import Image from "next/image";
import { finalCta } from "@/content/finalCta";
import { Ico } from "@/components/ui/Ico";
import { WaLink } from "@/components/ui/WaLink";

/** Posição de cada selo no anel (topo, direita, base, esquerda). */
const ORBIT_SPOTS = [
  { left: "50%", top: 0, margin: "-15px 0 0 -44px" },
  { right: 0, top: "50%", margin: "-15px -46px 0 0" },
  { left: "50%", bottom: 0, margin: "0 0 -15px -38px" },
  { left: 0, top: "50%", margin: "-15px 0 0 -24px" },
] as const;

/** Fechamento: painel com o convite ao diagnóstico e a OBS no centro de uma órbita. */
export function FinalCta() {
  return (
    <section className="final" id="final">
      <div className="wrap">
        <div className="cx cta rv">
          <div>
            <div className="label">
              <i />
              {finalCta.label}
            </div>
            <h2 className="ft" style={{ marginTop: 22 }}>
              {finalCta.title}
            </h2>
            <p className="fsub">{finalCta.subtitle}</p>
            <div className="ctas">
              <WaLink variant="premium" message={finalCta.message}>
                {finalCta.cta} <span className="arr">&rarr;</span>
              </WaLink>
            </div>
            <p className="fmeta">
              {finalCta.meta.flatMap((m, i) => (i === 0 ? [m] : [<i key={`d${i}`} />, m]))}
            </p>
            <p className="scar">
              <i />
              {finalCta.scarcity}
            </p>
          </div>
          <div className="orbit" aria-hidden="true">
            <span className="rg r1" />
            <span className="rg r2" />
            <span className="rg r3" />
            <div className="spin">
              {finalCta.orbit.map((o, i) => (
                <span key={o.label} className="oc" style={ORBIT_SPOTS[i]}>
                  <Ico name={o.icon} />
                  {o.label}
                </span>
              ))}
            </div>
            <div className="core2">
              <Image src="/logos/logo-o-bom-sobrinho.png" alt="" width={96} height={96} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
