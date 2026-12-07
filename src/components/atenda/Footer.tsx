import Image from "next/image";
import Link from "next/link";
import { ConsentReopen } from "@/components/layout/ConsentReopen";
import { atenda } from "@/content/atenda";
import { site } from "@/content/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { ExtLink } from "./Links";

/** Rodapé do /atenda. Sem razão social e CNPJ até o Franck informar. */
export function AtendaFooter() {
  const f = atenda.footer;
  return (
    <footer className="foot">
      <div className="wrap2">
        <div className="top">
          <Link href="/atenda" className="brand" aria-label={f.homeLabel}>
            <Image src="/logos/logo-o-bom-sobrinho.png" alt="" width={80} height={80} />
            <span>
              <b>{atenda.name}</b>
              <small>{f.product}</small>
            </span>
          </Link>
          <ul>
            <li>
              <ExtLink href={atenda.termsUrl}>{f.links.terms}</ExtLink>
            </li>
            <li>
              <ExtLink href={atenda.privacyUrl}>{f.links.privacy}</ExtLink>
            </li>
            <li>
              <ExtLink href={buildWhatsAppUrl(atenda.hero.whatsappMessage)}>{f.links.whatsapp}</ExtLink>
            </li>
            <li>
              <ExtLink href={site.instagram}>{f.links.instagram}</ExtLink>
            </li>
            <ConsentReopen />
          </ul>
        </div>
        <div className="cp">
          <span>
            © {new Date().getFullYear()} {site.legal}
          </span>
          <a href={site.url}>{f.siteLabel}</a>
        </div>
      </div>
    </footer>
  );
}
