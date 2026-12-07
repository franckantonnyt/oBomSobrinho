import { atenda } from "@/content/atenda";
import { JsonLd } from "@/components/ui/JsonLd";
import { faqPageJsonLd, softwareApplicationJsonLd } from "@/lib/jsonLd";
import { pageMetadata } from "@/lib/seo";
import { Navbar } from "@/components/layout/Navbar";
import { PageShell } from "@/components/layout/PageShell";
import { Hero } from "@/components/atenda/Hero";
import { CallScene } from "@/components/atenda/CallScene";
import { TeachScene } from "@/components/atenda/TeachScene";
import { Bento } from "@/components/atenda/Bento";
import { Plans } from "@/components/atenda/Plans";
import { Faq } from "@/components/atenda/Faq";
import { Closing } from "@/components/atenda/Closing";
import { Bridge } from "@/components/atenda/Bridge";
import { AtendaFooter } from "@/components/atenda/Footer";
import { SectionHead } from "@/components/atenda/Reveal";
import "./atenda.css";

export const metadata = pageMetadata({
  title: atenda.meta.title,
  description: atenda.meta.description,
  path: "/atenda",
});

export default function AtendaPage() {
  const { call, teach, bento, plans, faq } = atenda;
  return (
    <>
      <PageShell scope="atd">
        <Navbar links={atenda.nav} cta={{ label: atenda.headerCta, href: atenda.signupUrl }} />
        <main id="main" className="atd-main">
          <Hero />

          <section className="sec" id="te-chama">
            <SectionHead kicker={call.kicker} title={call.title} text={call.text} />
            <CallScene />
          </section>

          <section className="sec" id="ensina">
            <div className="wrap2">
              <SectionHead kicker={teach.kicker} title={teach.title} text={teach.text} />
              <TeachScene />
            </div>
          </section>

          <section className="sec" id="organiza">
            <div className="wrap2">
              <SectionHead kicker={bento.kicker} title={bento.title} />
              <Bento />
            </div>
          </section>

          <section className="sec" id="planos">
            <div className="wrap2">
              <SectionHead kicker={plans.kicker} title={plans.title} />
              <Plans />
            </div>
          </section>

          <section className="sec" id="duvidas">
            <div className="wrap2">
              <SectionHead kicker={faq.kicker} title={faq.title} />
              <Faq />
            </div>
          </section>

          <Closing />
          <Bridge />
        </main>
        <AtendaFooter />
      </PageShell>
      <JsonLd data={softwareApplicationJsonLd()} />
      <JsonLd data={faqPageJsonLd(faq.items)} />
    </>
  );
}
