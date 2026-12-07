/** 02: cards por gargalo, presos na tela e correndo de lado com a rolagem. */
export const bottlenecks = {
  number: "02",
  kicker: "Onde a operação trava",
  title: "Sistemas que a gente desenha pro seu jeito de operar.",
  lead: "Do cliente chegar ao dinheiro no caixa, cada etapa tem um gargalo. A gente acha o seu e constrói a saída.",
  /** Cartão final com o botão do diagnóstico. */
  end: {
    title: "O seu gargalo não está aqui?",
    text: "Sem formulário, sem pitch. Conta em uma mensagem o que mais trava na sua operação.",
    cta: "Quero um diagnóstico gratuito",
    message: "Oi! Vim pelo site da OBS e quero automatizar meu negócio.",
  },
  /** `ai: true` marca o chip com a marca da IA. */
  cards: [
    {
      stage: "Chegada",
      pain: "Cliente chega por todo lado e alguém passa tudo à mão pro sistema.",
      title: "Tudo que entra cai direto no seu fluxo.",
      text: "Site, loja virtual e página de agendamento ligados ao sistema. O pedido já chega com a origem e o próximo passo.",
      chips: [{ label: "Site" }, { label: "Loja virtual" }, { label: "Agendamento online" }, { label: "IA qualifica e prioriza", ai: true }],
    },
    {
      stage: "Pedido",
      pain: "Cada setor numa planilha, e o mesmo dado digitado duas vezes.",
      title: "Pedido, agenda e contrato no mesmo lugar.",
      text: "Digitou uma vez, todo mundo vê. Agenda, contratos, estoque e portal do cliente no jeito que o seu negócio funciona.",
      chips: [{ label: "Agenda" }, { label: "Contratos" }, { label: "Estoque" }, { label: "Portal do cliente" }],
    },
    {
      stage: "Rotina",
      pain: "Confirmação, cobrança e lembrete que só acontecem se alguém lembrar.",
      title: "O que repete toda semana, feito sozinho.",
      text: "Lembrete, confirmação, cobrança e relatório saem na hora certa, sem ninguém precisar lembrar.",
      chips: [{ label: "Lembrete" }, { label: "Confirmação" }, { label: "Cobrança" }, { label: "IA prevê quem vai faltar", ai: true }],
    },
    {
      stage: "Gestão",
      pain: "Você só sabe como foi o mês quando o mês acaba.",
      title: "Os números do negócio na tela, todo dia.",
      text: "Painel com o que entrou, o que falta receber e o que está parado, atualizado a cada pedido.",
      chips: [{ label: "Painel" }, { label: "Indicadores" }, { label: "IA aponta onde o dinheiro escapa", ai: true }],
    },
    {
      stage: "Migração",
      pain: "A planilha virou o sistema da empresa, e só uma pessoa entende.",
      title: "Da planilha pra um sistema que todo mundo usa.",
      text: "A gente leva o que você já usa (planilha, ferramenta pronta, sistema de terceiros) pro seu jeito, e liga o que precisa continuar conectado.",
      chips: [{ label: "Planilha" }, { label: "Ferramenta pronta" }, { label: "Sistema de terceiros" }],
    },
  ],
  /** Rótulos das mini telas de cada card (o resto é esqueleto). */
  screens: {
    arrivals: ["Site", "Loja", "Agendamento", "Formulário"],
    tabs: ["Agenda", "Contratos", "Estoque", "Portal"],
    routine: [
      { icon: "bell", label: "Lembrete" },
      { icon: "cal", label: "Confirmação" },
      { icon: "dollar", label: "Cobrança" },
      { icon: "file", label: "Relatório" },
    ],
    panel: { title: "Painel", live: "atualizado agora", kpis: ["Entrou", "A receber", "Parado"], alert: "Alerta da IA" },
    migration: { sheet: "Planilha", system: "Sistema", columns: ["A", "B", "C"] },
  },
} as const;
