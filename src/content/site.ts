/** Fallback público; produção pode sobrescrever via NEXT_PUBLIC_WHATSAPP_NUMBER. */
export const defaultWhatsAppNumber = "5533984033279";

export const site = {
  name: "OBS",
  longName: "O Bom Sobrinho",
  tagline: "Operação inteligente · O trabalho repetitivo no automático",
  url:
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.obomsobrinho.com.br",
  instagram: "https://www.instagram.com/obomsobrinho",
  /** Política de privacidade (copy em `content/privacidade.ts`). */
  privacyPath: "/privacidade",
  // Label curto do CTA premium (navbar, FAB) — a versão longa fica no Hero/FinalCTA.
  ctaShort: "Diagnóstico gratuito",
  /** Rótulos dos canais nos rodapés. */
  channels: { whatsapp: "WhatsApp", instagram: "@obomsobrinho" },
  /** Linha legal dos rodapés, depois de "© ano". Razão social e CNPJ entram quando o Franck informar. */
  legal: "O Bom Sobrinho · Mutum/MG. Todos os direitos reservados.",
  nav: [
    { label: "Serviços", href: "#servicos" },
    { label: "Atenda", href: "/atenda" },
    { label: "Como funciona", href: "#como-funciona" },
    { label: "FAQ", href: "#faq" },
  ],
} as const;
