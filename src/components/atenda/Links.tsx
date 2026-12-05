import Link from "next/link";
import type { ReactNode } from "react";
import { atenda } from "@/content/atenda";
import { cn } from "@/lib/cn";

/** Link externo: abre em outra aba sem expor `window.opener`. */
export function ExtLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}

/** Todo "Testar grátis" da página leva ao cadastro do app. */
export function AtendaCta({
  variant,
  children,
  className,
}: {
  variant: "premium" | "outline";
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={atenda.signupUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={cn("btn", variant === "premium" ? "btn-premium" : "btn-outline", className)}
    >
      {children}
    </Link>
  );
}
