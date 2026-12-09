import { memo, type CSSProperties, type ReactNode } from "react";
import { atenda } from "@/content/atenda";
import type { ThreadItem } from "@/lib/useScene";
import { cn } from "@/lib/cn";

const { app } = atenda;

export function ChatHead({
  initials,
  name,
  phone,
  tone,
  badge,
}: {
  initials: string;
  name: string;
  phone: string;
  tone?: { bg: string; fg: string };
  badge?: ReactNode;
}) {
  const style: CSSProperties | undefined = tone ? { background: tone.bg, color: tone.fg } : undefined;
  return (
    <div className="chead">
      <div className="av" style={style}>
        {initials}
      </div>
      <div>
        <b>
          {name} {badge}
        </b>
        <small>&#9679; {phone}</small>
      </div>
      <div className="toggle">
        {app.aiOn} <i />
      </div>
    </div>
  );
}

export function Compose() {
  return (
    <div className="compose">
      <span>{app.composer}</span>
      <span />
    </div>
  );
}

/** Uma mensagem. Memoizada: durante a digitação só a bolha que muda renderiza de novo. */
const Row = memo(function Row({ it }: { it: ThreadItem }) {
  if (it.kind === "sys") return <div className={cn("sys", it.tone)}>{it.text}</div>;
  return (
    <div className={cn("msg", `m-${it.kind}`)}>
      {it.kind === "ia" ? <small>{app.aiLabel}</small> : null}
      <span className="tx">
        {it.typing ? (
          <span className="typing" aria-label="digitando">
            <i />
            <i />
            <i />
          </span>
        ) : (
          it.text
        )}
      </span>
      {it.time ? <span className="t">{it.time}</span> : null}
    </div>
  );
});

/** Mensagens da conversa simulada. Cada uma entra com a animação `msg-in` (CSS). */
export function ThreadView({ items, fading }: { items: ThreadItem[]; fading: boolean }) {
  return (
    <div className="thread" style={{ opacity: fading ? 0 : 1, transition: fading ? "opacity .5s" : "none" }}>
      {items.map((it) => (
        <Row key={it.id} it={it} />
      ))}
    </div>
  );
}
