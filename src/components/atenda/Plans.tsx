import { atenda } from "@/content/atenda";
import type { AtendaPlan } from "@/content/atenda";
import { formatBRL } from "@/lib/calculadora";
import { cn } from "@/lib/cn";
import { Reveal } from "./Reveal";

const { plans } = atenda;

function PlanCard({ plan, index }: { plan: AtendaPlan; index: number }) {
  return (
    <Reveal className={cn("glass-card plan", plan.highlight && "hl")} delay={index * 0.12}>
      <h3>{plan.name}</h3>
      <p className="price">
        <b>{formatBRL(plan.price)}</b>
        <span>{plans.perMonth}</span>
      </p>
      <p className="line">{plan.line}</p>
    </Reveal>
  );
}

export function Plans() {
  return (
    <>
      <Reveal as="p" className="bridge-line">
        {plans.bridge}
      </Reveal>
      <div className="plans">
        {plans.items.map((p, i) => (
          <PlanCard key={p.name} plan={p} index={i} />
        ))}
      </div>
    </>
  );
}
