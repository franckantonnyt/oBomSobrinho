import Image from "next/image";
import Link from "next/link";
import { atenda } from "@/content/atenda";
import { site } from "@/content/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { ExtLink } from "./Links";

/** Rodapé do /atenda. Sem linha de razão social e CNPJ até o Franck informar. */
export function AtendaFooter() {
  const f = atenda.footer;
  return (
    <footer className="foot">
      <div className="wrap2">
        <div className="row">
          <Link href="/atenda" className="flogo" aria-label={atenda.name}>
            <Image src="/logos/logo-o-bom-sobrinho.png" alt="" width={56} height={56} />
            {atenda.name}
          </Link>
          <div className="fl">
            <ExtLink href={atenda.termsUrl}>
              {f.links.terms}
            </ExtLink>
            <ExtLink href={atenda.privacyUrl}>
              {f.links.privacy}
            </ExtLink>
            <ExtLink href={buildWhatsAppUrl(atenda.hero.whatsappMessage)}>
              {f.links.whatsapp}
            </ExtLink>
            <ExtLink href={site.instagram}>
              Instagram
            </ExtLink>
          </div>
        </div>
        <div className="row">
          <span>{f.owner}</span>
        </div>
      </div>
    </footer>
  );
}
