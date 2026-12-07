"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import { WaLink } from "@/components/ui/WaLink";

/** Botão fixo do celular: aparece depois do topo e some no fechamento (que já tem o botão). */
export function FloatingCta() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    // O botão só existe no celular (.fab some no desktop): não mede a rolagem à toa.
    const mq = window.matchMedia("(max-width: 900px)");
    const final = document.getElementById("final");
    const paint = () => {
      const vh = window.innerHeight;
      if (!mq.matches) return setShow(false);
      setShow(window.scrollY > vh * 0.9 && (!final || final.getBoundingClientRect().top > vh * 0.6));
    };
    paint();
    window.addEventListener("scroll", paint, { passive: true });
    window.addEventListener("resize", paint);
    return () => {
      window.removeEventListener("scroll", paint);
      window.removeEventListener("resize", paint);
    };
  }, []);

  return (
    <div className={cn("fab", show && "show")} inert={!show}>
      <WaLink variant="premium">
        {site.ctaShort} <span className="arr">&rarr;</span>
      </WaLink>
    </div>
  );
}
