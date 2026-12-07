/** 06: como começa (3 passos, o primeiro é um WhatsApp de verdade). */
export const howItWorks = {
  number: "06",
  kicker: "Como começa",
  title: "Do primeiro 'oi' no WhatsApp à operação rodando.",
  lead: "Sem reunião de 2 horas pra discutir tabela. Você chama, a gente entende o gargalo e coloca pra rodar.",
  whatsapp: {
    name: "OBS",
    status: "online",
    day: "Hoje",
    out: { text: "oi! queria ver um sistema pro meu negócio", time: "14:02" },
    in: { text: "Oi! Me conta: o que mais trava na sua operação hoje?", time: "14:03" },
  },
  meters: [
    { label: "Ainda é manual", width: "72%", tone: "a" },
    { label: "Dá pra rodar sozinho", width: "58%", tone: "b" },
  ],
  switches: [
    { label: "Sistema", ai: false },
    { label: "Automações", ai: false },
    { label: "IA onde dá retorno", ai: true },
    { label: "Equipe", ai: false },
  ],
  steps: [
    {
      title: "Você chama no WhatsApp",
      text: "Sem formulário, sem pitch. Conta em uma mensagem o que mais trava na sua operação.",
    },
    {
      title: "A gente mapeia o gargalo",
      text: "Diagnóstico gratuito: mostramos o que ainda é manual, o que dá pra rodar sozinho e onde a IA ajuda de verdade.",
    },
    {
      title: "Colocamos pra rodar",
      text: "Desenhamos o sistema no seu jeito, com IA acelerando a construção, ligamos as automações e treinamos a equipe.",
    },
  ],
} as const;
