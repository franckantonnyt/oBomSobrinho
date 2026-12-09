import { atenda } from "@/content/atenda";
import { JsonLd } from "@/components/ui/JsonLd";
import { faqPageJsonLd, softwareApplicationJsonLd } from "@/lib/jsonLd";
import { pageMetadata } from "@/lib/seo";
import { Navbar } from "@/components/layout/Navbar";
import { PageShell } from "@/components/layout/PageShell";
import { Hero } from "@/components/atenda/Hero";
import { CallScene } from "@/components/atenda/CallScene";
import { Calculator } from "@/components/atenda/Calculator";
import { Bento } from "@/components/atenda/Bento";
import { Plans } from "@/components/atenda/Plans";
import { Faq } from "@/components/atenda/Faq";
import { Closing } from "@/components/atenda/Closing";
import { AtendaFooter } from "@/components/atenda/Footer";
import { SectionHead } from "@/components/atenda/Reveal";
import "./atenda.css";

export const metadata = pageMetadata({
  title: atenda.meta.title,
  description: atenda.meta.description,
  path: "/atenda",
});

export default function AtendaPage() {
  const { anchors, legacyAnchors, call, calc, bento, plans, faq } = atenda;
  const [callLegacy, ...callAliases] = legacyAnchors.call;
  return (
    <>
      <PageShell scope="atd">
        <Navbar links={atenda.nav} cta={{ label: atenda.headerCta, href: atenda.signupUrl }} />
        <main id="main" className="atd-main">
          <Hero />

          {/* Ids antigos (#te-chama, #ensina) seguem valendo e caem aqui, na seção mais próxima. */}
          <section className="sec" id={callLegacy}>
            {callAliases.map((id) => (
              <span key={id} id={id} aria-hidden />
            ))}
            <SectionHead id={anchors.how} kicker={call.kicker} title={call.title} text={call.text} />
            <CallScene />
          </section>

          <section className="sec">
            <div className="wrap2">
              <SectionHead id={anchors.calc} title={calc.title} />
              <Calculator />
            </div>
          </section>

          <section className="sec" id={anchors.more}>
            <div className="wrap2">
              <SectionHead kicker={bento.kicker} title={bento.title} />
              <Bento />
            </div>
          </section>

          <section className="sec" id={anchors.plans}>
            <div className="wrap2">
              <SectionHead kicker={plans.kicker} title={plans.title} />
              <Plans />
            </div>
          </section>

          <section className="sec" id={anchors.faq}>
            <div className="wrap2">
              <SectionHead kicker={faq.kicker} title={faq.title} />
              <Faq />
            </div>
          </section>

          <Closing />
        </main>
        <AtendaFooter />
      </PageShell>
      <JsonLd data={softwareApplicationJsonLd()} />
      <JsonLd data={faqPageJsonLd(faq.items)} />
    </>
  );
}
