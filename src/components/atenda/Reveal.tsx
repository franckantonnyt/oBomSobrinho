"use client";

import { useRef, type ElementType, type ReactNode, type RefObject } from "react";
import { motion, useInView, useScroll, useTransform, type MotionValue } from "framer-motion";
import { cn } from "@/lib/cn";

/** true depois que o elemento aparece na tela (uma vez). Mesmo gatilho de todas as entradas da página. */
export function useRevealed(ref: RefObject<Element | null>) {
  return useInView(ref, { once: true, amount: 0.2 });
}

/** Entra com fade e subida quando chega na tela (uma vez). */
export function Reveal({
  children,
  className,
  delay = 0,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: ElementType;
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useRevealed(ref);
  return (
    <Tag
      ref={ref}
      className={cn("fade", inView && "in", className)}
      style={delay ? { transitionDelay: `${delay}s` } : undefined}
    >
      {children}
    </Tag>
  );
}

function Word({ word, i, n, progress }: { word: string; i: number; n: number; progress: MotionValue<number> }) {
  const start = i / n;
  const opacity = useTransform(progress, (p) => (p > start ? Math.min(1, 0.14 + (p - start) * n * 0.9) : 0.14));
  return (
    <>
      <motion.span className="wd" style={{ opacity }}>
        {word}
      </motion.span>{" "}
    </>
  );
}

/** Título que acende palavra por palavra conforme a rolagem. */
export function RevealWords({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.92", "start 0.5"] });
  const words = text.split(" ");
  return (
    <h2 ref={ref} className={cn("reveal-words", className)} aria-label={text}>
      {words.map((w, i) => (
        <Word key={i} word={w} i={i} n={words.length} progress={scrollYProgress} />
      ))}
    </h2>
  );
}

/** Cabeçalho padrão de seção: kicker, título que acende e texto. */
export function SectionHead({ id, kicker, title, text }: { id?: string; kicker?: string; title: string; text?: string }) {
  return (
    <div className="head" id={id}>
      {kicker ? <Reveal className="kicker">{kicker}</Reveal> : null}
      <RevealWords text={title} />
      {text ? <Reveal as="p">{text}</Reveal> : null}
    </div>
  );
}
