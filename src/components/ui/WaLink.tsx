import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

/** Link para o WhatsApp da OBS com os botões do design system da home (`.btn`, escopo `.obs`). */
export function WaLink({
  message,
  variant = "outline",
  small,
  className,
  children,
}: {
  /** Mensagem pré-preenchida; sem ela vale a padrão do site. */
  message?: string;
  variant?: "premium" | "outline";
  small?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={buildWhatsAppUrl(message)}
      target="_blank"
      rel="noopener noreferrer"
      className={cn("btn", variant === "premium" ? "btn-premium" : "btn-outline", small && "btn-sm", className)}
    >
      {children}
    </a>
  );
}
