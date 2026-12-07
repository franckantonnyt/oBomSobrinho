import { atenda } from "@/content/atenda";
import { seo } from "@/content/seo";
import { site } from "@/content/site";

const CONTEXT = "https://schema.org";

/** Answers may carry a `{link}` marker (see `content/faq.ts`); structured data wants plain text. */
type FaqSource = { q: string; a: string; link?: { label: string } };

export function professionalServiceJsonLd() {
  const b = seo.business;
  const sameAs: string[] = [site.instagram];
  if (b.googleBusinessProfileUrl) sameAs.push(b.googleBusinessProfileUrl);

  return {
    "@context": CONTEXT,
    "@type": "ProfessionalService",
    "@id": `${site.url}/#business`,
    name: b.legalName,
    alternateName: b.alternateName,
    url: site.url,
    description: b.description,
    logo: `${site.url}${b.logoPath}`,
    telephone: b.telephone,
    email: b.email,
    address: {
      "@type": "PostalAddress",
      addressLocality: b.address.locality,
      addressRegion: b.address.region,
      addressCountry: b.address.country,
    },
    areaServed: { "@type": "Country", name: b.areaServed },
    sameAs,
  };
}

/** Offers come from the same `atenda.plans.items` the pricing section renders. */
export function softwareApplicationJsonLd() {
  const url = `${site.url}/atenda`;
  return {
    "@context": CONTEXT,
    "@type": "SoftwareApplication",
    name: atenda.name,
    url,
    description: atenda.meta.description,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    inLanguage: "pt-BR",
    publisher: { "@type": "Organization", name: seo.business.legalName, url: site.url },
    offers: atenda.plans.items.map((plan) => ({
      "@type": "Offer",
      name: plan.name,
      url,
      price: plan.price.toFixed(2),
      priceCurrency: "BRL",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: plan.price.toFixed(2),
        priceCurrency: "BRL",
        unitCode: "MON",
        billingIncrement: 1,
      },
    })),
  };
}

export function faqPageJsonLd(items: readonly FaqSource[]) {
  return {
    "@context": CONTEXT,
    "@type": "FAQPage",
    mainEntity: items.map((it) => ({
      "@type": "Question",
      name: it.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: it.link ? it.a.replace("{link}", it.link.label) : it.a,
      },
    })),
  };
}
