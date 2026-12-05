"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Lançado por `wait` quando a cena foi desmontada: o script para sem erro. */
export class SceneStopped extends Error {}

export type Wait = (ms: number) => Promise<void>;

export function prefersReducedMotion(): boolean {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Relógio de uma cena: `wait` some com o tempo no modo reduzido e rejeita depois de `stop`. */
export function createClock(reduce: boolean) {
  let alive = true;
  const wait: Wait = (ms) =>
    new Promise((resolve, reject) => {
      if (!alive) return reject(new SceneStopped());
      setTimeout(() => (alive ? resolve() : reject(new SceneStopped())), reduce ? 0 : ms);
    });
  return { wait, stop: () => void (alive = false), isAlive: () => alive };
}

/** Roda um script async em loop enquanto o elemento está na tela. Parado fora dela
 *  (o ciclo em andamento termina). Com movimento reduzido roda uma vez e fica no estado final. */
export function useLoopWhenVisible<T extends HTMLElement>(
  run: (wait: Wait, reduce: boolean) => Promise<void>,
  threshold = 0.35,
) {
  const ref = useRef<T>(null);
  const runRef = useRef(run);
  useEffect(() => {
    runRef.current = run;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = prefersReducedMotion();
    const clock = createClock(reduce);
    let visible = false;
    let running = false;

    async function go() {
      if (!visible || running) return;
      running = true;
      try {
        while (visible && clock.isAlive()) {
          await runRef.current(clock.wait, reduce);
          if (reduce) break;
        }
      } catch (e) {
        if (!(e instanceof SceneStopped)) throw e;
      } finally {
        running = false;
      }
    }

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting;
        void go();
      },
      { threshold },
    );
    io.observe(el);
    return () => {
      clock.stop();
      io.disconnect();
    };
  }, [threshold]);

  return ref;
}

type Msg =
  | { kind: "cli" | "ia"; text: string; time?: string; typing?: boolean }
  | { kind: "sys"; tone: "amber" | "lilac" | "green"; text: string };

export type ThreadItem = Msg & { id: number };

/** Mensagens de uma conversa simulada. */
export function useThread() {
  const [items, setItems] = useState<ThreadItem[]>([]);
  const next = useRef(0);
  const [fading, setFading] = useState(false);

  const push = useCallback((item: Msg) => {
    const id = next.current++;
    setItems((cur) => [...cur, { ...item, id }]);
    return id;
  }, []);
  const update = useCallback((id: number, patch: Partial<Extract<ThreadItem, { kind: "cli" | "ia" }>>) => {
    setItems((cur) => cur.map((i) => (i.id === id && i.kind !== "sys" ? { ...i, ...patch } : i)));
  }, []);
  const clear = useCallback(() => setItems([]), []);
  /** Some a conversa com um fade e esvazia (fim de um ciclo). */
  const fadeClear = useCallback(async (wait: Wait) => {
    setFading(true);
    try {
      await wait(550);
      setItems([]);
    } finally {
      setFading(false); // também se a cena foi interrompida no meio
    }
  }, []);

  return { items, fading, push, update, clear, fadeClear };
}

/** A IA "pensa" (três pontinhos) e responde de uma vez. */
export async function iaReplies(
  thread: ReturnType<typeof useThread>,
  wait: Wait,
  text: string,
  time: string,
  thinkMs = 650,
) {
  const id = thread.push({ kind: "ia", text: "", typing: true });
  await wait(thinkMs);
  thread.update(id, { text, typing: false, time });
}

/** A IA escreve letra a letra (cena do Conhecimento). */
export async function iaTypes(
  thread: ReturnType<typeof useThread>,
  wait: Wait,
  reduce: boolean,
  text: string,
  time: string,
) {
  const id = thread.push({ kind: "ia", text: "", typing: true });
  await wait(1300);
  if (reduce) {
    thread.update(id, { text, typing: false, time });
    return;
  }
  thread.update(id, { typing: false });
  for (let i = 1; i <= text.length; i++) {
    thread.update(id, { text: text.slice(0, i) });
    const ch = text[i - 1];
    let d = 18 + Math.random() * 18;
    if (ch === ",") d += 120;
    if (ch === "." || ch === "?" || ch === "!") d += 220;
    await wait(d);
  }
  thread.update(id, { time });
}
