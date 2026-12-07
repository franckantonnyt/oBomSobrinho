import Image from "next/image";
import Link from "next/link";
import { ConsentReopen } from "@/components/layout/ConsentReopen";
import { Ico } from "@/components/ui/Ico";
import { WordmarkParticles } from "@/components/visuals/WordmarkParticles";
import { privacidade } from "@/content/privacidade";
import { site } from "@/content/site";
import { buildWhatsAppUrl, getContactEmail } from "@/lib/whatsapp";

/** Rodapé da home: a marca em partículas, o selo e os canais. */
export function Footer() {
  const email = getContactEmail();
  const year = new Date().getFullYear();

  return (
    <footer className="foot">
      <div className="wrap">
        <div className="wmw">
          <WordmarkParticles />
          <p className="sr">{site.longName}</p>
        </div>
        <div className="top">
          <Link className="lg" href="/" aria-label={`${site.longName}, início`}>
            <Image src="/logos/logo-o-bom-sobrinho.png" alt={site.longName} width={88} height={88} />
          </Link>
          <ul>
            <li>
              <a href={buildWhatsAppUrl()} target="_blank" rel="noopener noreferrer">
                <Ico name="chat" />
                {site.channels.whatsapp}
              </a>
            </li>
            {email ? (
              <li>
                <a href={`mailto:${email}`}>
                  <Ico name="mail" />
                  {email}
                </a>
              </li>
            ) : null}
            <li>
              <a href={site.instagram} target="_blank" rel="noopener noreferrer">
                <Ico name="ig" />
                {site.channels.instagram}
              </a>
            </li>
            <li>
              <Link href={site.privacyPath}>{privacidade.footerLabel}</Link>
            </li>
            <ConsentReopen />
          </ul>
        </div>
        <p className="cp">
          © {year} {site.legal}
        </p>
      </div>
    </footer>
  );
}
