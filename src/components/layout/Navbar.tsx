"use client";

import Image from "next/image";
import Link from "next/link";
import { useLayoutEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

/** Botão do cabeçalho com link próprio (ex.: /atenda leva ao cadastro do app). */
type NavbarCta = { label: string; href: string };

// Pill claro com borda em gradiente (o mesmo CTA premium do resto do site).
const premiumLink =
  "btn-premium inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold tracking-wide text-[#0e0d14] shadow-[0_10px_36px_-14px_rgba(0,0,0,0.5)] transition-[transform,box-shadow] duration-200 hover:shadow-[0_18px_48px_-14px_rgba(168,85,247,0.45)] focus-visible:outline-2 focus-visible:outline-offset-4";

function CtaButton({ cta, className }: { cta?: NavbarCta; className?: string }) {
  return (
    <Link
      href={cta?.href ?? buildWhatsAppUrl()}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(premiumLink, className)}
    >
      {cta?.label ?? site.ctaShort}
    </Link>
  );
}

// Marca em duas linhas: tudo menos a última palavra, e a última.
const brandWords = site.longName.split(" ");
const brandLines = [brandWords.slice(0, -1).join(" "), brandWords[brandWords.length - 1]];

type NavLink = { label: string; href: string };

/** Sem `cta`, o botão do cabeçalho é o WhatsApp padrão do site; sem `links`, o menu é o do site. */
export function Navbar({ cta, links = site.nav }: { cta?: NavbarCta; links?: readonly NavLink[] } = {}) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useLayoutEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 w-full border-b border-transparent",
        "transition-[border-color,background-color,backdrop-filter] duration-300 ease-out motion-reduce:transition-none",
        scrolled
          ? "border-white/5 bg-bg/80 backdrop-blur-md backdrop-saturate-150"
          : "bg-bg/60 [backdrop-filter:none] [-webkit-backdrop-filter:none]"
      )}
    >
      <div className="container-page flex h-16 items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr]">
        <Link
          href="/"
          className="flex items-center md:justify-self-start"
          aria-label={`${site.longName}, início`}
        >
          <Image
            src="/logos/logo-o-bom-sobrinho.png"
            alt=""
            width={76}
            height={76}
            className="size-[34px] shrink-0 object-contain md:size-[38px]"
            priority
          />
          <span className="ml-[11px] font-display text-[15px] font-semibold leading-[1.08] tracking-[-0.01em] text-white">
            {brandLines[0]}
            <br />
            {brandLines[1]}
          </span>
        </Link>

        <nav
          aria-label="Principal"
          className="hidden items-center gap-8 md:flex md:justify-self-center"
        >
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-fg-muted transition-colors hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:block md:justify-self-end">
          <CtaButton cta={cta} />
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="grid size-10 place-items-center rounded-lg border border-white/10 bg-white/5 text-white md:hidden"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          aria-expanded={open}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-white/5 bg-bg/95 backdrop-blur md:hidden">
          <div className="container-page flex flex-col gap-4 py-5">
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="text-base font-medium text-fg-muted hover:text-white"
              >
                {item.label}
              </Link>
            ))}
            <CtaButton cta={cta} className="w-full" />
          </div>
        </div>
      ) : null}
    </header>
  );
}
