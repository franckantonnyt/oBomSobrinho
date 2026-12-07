/** 05: operação em fluxo (diagrama em camadas e os 5 passos presos na tela). */
export const operationFlow = {
  number: "05",
  kicker: "Operação em fluxo",
  title: "Sua operação inteira, conversando entre si.",
  lead: "Pedido, agenda, financeiro e equipe num fluxo só, sem retrabalho, sem dependência manual, sem setor isolado.",
  entryLabel: "Entrada",
  destLabel: "Destino",
  entries: [
    { icon: "chat", name: "WhatsApp", sub: "Pedido" },
    { icon: "ig", name: "Instagram", sub: "Direct" },
    { icon: "call", name: "Ligação", sub: "Vira registro" },
    { icon: "globe", name: "Site", sub: "Formulário" },
    { icon: "mail", name: "E-mail", sub: "Inbox" },
  ],
  core: { name: "Sistema OBS", before: "A lógica da sua operação, com ", strong: "IA qualificando e priorizando" },
  destinations: [
    { icon: "cal", name: "Agenda", sub: "Slot reservado" },
    { icon: "dollar", name: "Financeiro", sub: "Cobrança automática" },
    { icon: "users", name: "Equipe", sub: "Notificação interna" },
    { icon: "bell", name: "Notificação", sub: "Lembrete agendado" },
  ],
  loop: { title: "Confirmação automática", text: "Cliente recebe lembrete · sem ninguém precisar lembrar" },
  stepsLabel: "O que o sistema faz sozinho, passo a passo",
  steps: [
    { name: "Recebe", text: "Mensagem, pedido ou ligação entra por qualquer canal: WhatsApp, Instagram, telefone, site ou e-mail." },
    { name: "Qualifica", text: "A IA entende o pedido, mede a urgência e põe na frente o que vale mais, sem ninguém triar um por um." },
    { name: "Organiza", text: "Joga cada coisa no lugar certo: agenda, financeiro, fila de trabalho." },
    { name: "Executa", text: "Confirma, agenda, cobra e avisa sozinho, na hora, sem você lembrar." },
    { name: "Chama a equipe", text: "Quando precisa de gente, avisa a pessoa certa com o contexto pronto." },
  ],
  /** Rótulos das mini telas de cada passo. */
  scenes: {
    titles: ["Entrada", "Qualifica", "No lugar certo", "Sem você lembrar", "Equipe"],
    inbox: { channels: ["WhatsApp", "Instagram", "Ligação", "Site"], messages: ["WhatsApp", "Instagram", "Ligação"] },
    qualify: { pill: "IA mede a urgência e prioriza" },
    place: { lanes: [{ icon: "cal", label: "Agenda" }, { icon: "dollar", label: "Financeiro" }, { icon: "queue", label: "Fila de trabalho" }] },
    run: [
      { icon: "check", label: "Confirma" },
      { icon: "cal", label: "Agenda" },
      { icon: "dollar", label: "Cobra" },
      { icon: "bell", label: "Avisa" },
    ],
    team: { toast: "Avisa a pessoa certa", context: "Contexto pronto" },
  },
} as const;
