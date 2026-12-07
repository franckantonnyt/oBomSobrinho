import Link from "next/link";
import { atenda } from "@/content/atenda";

const { bridge } = atenda;

/** Ponte para o site da OBS, antes do rodapé. */
export function Bridge() {
  return (
    <aside className="bridge" aria-label={bridge.brand}>
      <div>
        <p className="k">
          <b>{bridge.brand}</b> · {bridge.kicker}
        </p>
        <h3>{bridge.title}</h3>
        <p className="t">{bridge.text}</p>
      </div>
      <Link href="/" className="go">
        {bridge.cta} <span aria-hidden>→</span>
      </Link>
    </aside>
  );
}
