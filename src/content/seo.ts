/** SEO and structured data copy. Home title and description are approved: change them here only. */

export const seo = {
  home: {
    title: "OBS: Sistemas sob Medida e Automação para Pequenas Empresas",
    description:
      "Sistemas sob medida, automações, sites e lojas virtuais ligados à sua operação, para pequenas e médias empresas. Diagnóstico gratuito pelo WhatsApp.",
    /** Social card (opengraph-image). Text is drawn on the image. */
    og: {
      alt: "OBS: sistemas sob medida e automação para pequenas empresas",
      kicker: "Sistemas sob medida · Automação · IA",
      lead: "Processos manuais criam gargalos.",
      accent: "Operações conectadas eliminam.",
      footnote: "Diagnóstico gratuito pelo WhatsApp",
      headlineSize: 62,
    },
  },

  atenda: {
    og: {
      alt: "Atenda: a central inteligente do seu WhatsApp, um produto da OBS",
      kicker: "Atenda · um produto da OBS",
      lead: "A central inteligente do seu",
      accent: "WhatsApp.",
      footnote: "Teste grátis por 7 dias, sem cartão e sem reunião",
      headlineSize: 84,
    },
  },

  /** Business facts used in the ProfessionalService JSON-LD. Only what Franck confirmed. */
  business: {
    legalName: "O Bom Sobrinho",
    alternateName: "OBS",
    description:
      "Agência que constrói sistemas sob medida, automações, sites e lojas virtuais para pequenas e médias empresas, e o Atenda, central de atendimento com IA no WhatsApp.",
    telephone: "+55 33 98403-3279",
    email: "obomsobrinho@gmail.com",
    /** No street and no postal code on purpose: not provided yet. */
    address: { locality: "Mutum", region: "MG", country: "BR" },
    areaServed: "Brasil",
    /** Light square logo (512 px) for search engines; the 2000 px original weighs about 1 MB. */
    logoPath: "/logos/logo-512.png",
    /** PENDING: Google Business Profile URL. Leave empty until Franck sends it; it is added to `sameAs` when set. */
    googleBusinessProfileUrl: "",
  },
} as const;
