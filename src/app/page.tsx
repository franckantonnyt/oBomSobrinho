import { Navbar } from "@/components/layout/Navbar";
import { PageShell } from "@/components/layout/PageShell";
import { Footer } from "@/components/layout/Footer";
import { HeroBackground } from "@/components/visuals/HeroBackground";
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
import "./home.css";

export default function HomePage() {
  return (
    <PageShell scope="obs">
      <Navbar />
      {/* Fundo parado, o mesmo da /atenda: só o conteúdo rola por cima. */}
      <HeroBackground className="fixed z-0" />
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
  );
}
