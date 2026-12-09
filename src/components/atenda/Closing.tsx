import { Rocket } from "lucide-react";
import { atenda } from "@/content/atenda";
import { AtendaCta } from "./Links";
import { ParticleWord } from "./ParticleWord";
import { Reveal } from "./Reveal";

const { final } = atenda;

export function Closing() {
  return (
    <Reveal className="closing2">
      <div className="box">
        <div className="orb2" aria-hidden />
        <ParticleWord />
        <h2>{final.title}</h2>
        <div className="cta-row">
          <AtendaCta variant="premium">
            {final.cta}
            <Rocket className="rk" strokeWidth={1.9} aria-hidden />
          </AtendaCta>
        </div>
        <p className="fmeta">{final.micro}</p>
      </div>
    </Reveal>
  );
}
