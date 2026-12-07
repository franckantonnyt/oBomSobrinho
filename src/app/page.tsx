import { JsonLd } from "@/components/ui/JsonLd";
import { Navbar } from "@/components/layout/Navbar";
import { PageShell } from "@/components/layout/PageShell";
import { Footer } from "@/components/layout/Footer";
import { HomeEffects } from "@/components/sections/HomeEffects";
import { FloatingCta } from "@/components/sections/FloatingCta";
import { Hero } from "@/components/sections/Hero";
import { Manifesto } from "@/components/sections/Manifesto";
import { Bottlenecks } from "@/components/sections/Bottlenecks";
import { AiSection } from "@/components/sections/AiSection";
import { Transformation } from "@/components/sections/Transformation";
import { OperationFlow } from "@/components/sections/OperationFlow";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { Faq } from "@/components/sections/Faq";
import { FinalCta } from "@/components/sections/FinalCta";
import { faq } from "@/content/faq";
import { seo } from "@/content/seo";
import { faqPageJsonLd, professionalServiceJsonLd } from "@/lib/jsonLd";
import { pageMetadata } from "@/lib/seo";
import "./home.css";

export const metadata = pageMetadata({
  title: seo.home.title,
  absoluteTitle: true,
  description: seo.home.description,
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <PageShell scope="obs">
        <Navbar />
        <HomeEffects />
        <FloatingCta />
        <main id="main" className="obs-main">
          <Hero />
          <Manifesto />
          <Bottlenecks />
          <AiSection />
          <Transformation />
          <OperationFlow />
          <HowItWorks />
          <Faq />
          <FinalCta />
        </main>
        <Footer />
      </PageShell>
      <JsonLd data={professionalServiceJsonLd()} />
      <JsonLd data={faqPageJsonLd(faq.items)} />
    </>
  );
}
