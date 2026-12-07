/** Cookie banner copy (LGPD). The banner only exists when a measurement ID is configured. */
import { site } from "@/content/site";

export const consent = {
  ariaLabel: "Aviso de cookies",
  title: "Posso medir as visitas?",
  text: "Usamos cookies de medição para entender o que funciona e melhorar o site. Só ligam se você aceitar.",
  /** Link at the end of the banner text. */
  policyLabel: "Política de privacidade",
  policyHref: site.privacyPath,
  accept: "Aceitar",
  reject: "Recusar",
  /** Footer link that reopens the banner so the choice can be changed. */
  reopen: "Preferências de cookies",
} as const;
