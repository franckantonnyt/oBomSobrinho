import { atenda } from "@/content/atenda";
import { JsonLd } from "@/components/ui/JsonLd";
import { faqPageJsonLd, softwareApplicationJsonLd } from "@/lib/jsonLd";
import { pageMetadata } from "@/lib/seo";
import { Navbar } from "@/components/layout/Navbar";
import { PageShell } from "@/components/layout/PageShell";
import { Hero } from "@/components/atenda/Hero";
import { CallScene } from "@/components/atenda/CallScene";
import { Calculator } from "@/components/atenda/Calculator";
import { Week, Control } from "@/components/atenda/Week";
import { Plans } from "@/components/atenda/Plans";
import { Faq } from "@/components/atenda/Faq";
import { Closing } from "@/components/atenda/Closing";
import { Bridge } from "@/components/atenda/Bridge";
import { AtendaFooter } from "@/components/atenda/Footer";
import { AtendaCta } from "@/components/atenda/Links";
import { Reveal, SectionHead } from "@/components/atenda/Reveal";
import "./atenda.css";

export const metadata = pageMetadata({
  title: atenda.meta.title,
  description: atenda.meta.description,
  path: "/atenda",
});

export default function AtendaPage() {
  const { call, start, calc, week, control, plans, faq } = atenda;
  return (
    <>
      <PageShell scope="atd">
        <Navbar links={atenda.nav} cta={{ label: atenda.headerCta, href: atenda.signupUrl }} />
        <main id="main" className="atd-main">
          <Hero />

          <section className="sec" aria-label={call.title}>
            <SectionHead id="como-funciona" title={call.title} />
            <CallScene />
          </section>

          <section className="sec">
            <SectionHead title={start.title} text={start.text} />
            <Reveal className="start">
              <AtendaCta variant="premium">
                {start.cta} <span className="arr">&rarr;</span>
              </AtendaCta>
              <p className="micro">{start.micro}</p>
            </Reveal>
          </section>

          <section className="sec">
            <div className="wrap2">
              <SectionHead id="calculadora" title={calc.title} />
              <Calculator />
            </div>
          </section>

          <section className="sec" aria-label={week.label}>
            <div className="wrap2">
              <Week />
            </div>
          </section>

          <section className="sec sec-s" aria-label={control.label}>
            <div className="wrap2">
              <Control />
            </div>
          </section>

          <section className="sec" aria-label={plans.label}>
            <div className="wrap2" id="planos">
              <Plans />
            </div>
          </section>

          <section className="sec sec-s" aria-label={faq.label}>
            <div className="wrap2" id="duvidas">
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
