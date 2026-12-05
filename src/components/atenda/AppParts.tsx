import Image from "next/image";
import { memo, type CSSProperties, type ReactNode } from "react";
import {
  Bot,
  Calendar,
  Contact,
  HandHelping,
  LayoutDashboard,
  MessagesSquare,
  SquareKanban,
  Users,
} from "lucide-react";
import { atenda } from "@/content/atenda";
import type { ThreadItem } from "@/lib/useScene";
import { cn } from "@/lib/cn";

const { app } = atenda;

const RAIL_ICONS: Record<string, typeof Bot> = {
  Painel: LayoutDashboard,
  Pedidos: HandHelping,
  Conversas: MessagesSquare,
  Agenda: Calendar,
  Contatos: Contact,
  Pipeline: SquareKanban,
  Agente: Bot,
  Equipe: Users,
};

/** Menu lateral do app (tela em Light). */
export function Rail() {
  return (
    <aside className="pane rail">
      <div className="brand">
        <span className="brand-mark">
          <Image src="/logos/logo-o-bom-sobrinho.png" alt="" width={48} height={48} />
        </span>
        {atenda.name}
      </div>
      {app.sections.map((sec) => (
        <div key={sec.title}>
          <small>{sec.title}</small>
          {sec.items.map((label) => {
            const Icon = RAIL_ICONS[label];
            return (
              <a key={label} className={cn(label === "Conversas" && "on")}>
                <Icon aria-hidden />
                {label}
              </a>
            );
          })}
        </div>
      ))}
      <div className="wa" style={{ marginTop: 60 }}>
        <i />
        {app.connected}
      </div>
    </aside>
  );
}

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
