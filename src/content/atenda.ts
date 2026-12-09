/** Página do Atenda (/atenda): toda a copy da página mora aqui. Texto da versão v7, aprovada em 2026-12-09.
 *  Nomes das pessoas das cenas são fictícios. Nunca travessão nos textos. */

import type { Period, Share } from "@/lib/calculadora";

export type AtendaFaq = { q: string; a: string };

export type AtendaPlan = {
  name: string;
  price: number;
  /** "1 pessoa da equipe · até 400 conversas por mês". */
  line: string;
  highlight?: boolean;
};

export type AtendaMsg = { kind: "cli" | "ia" | "auto"; text: string; time: string };

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

const plans: AtendaPlan[] = [
  { name: "Essencial", price: 197, line: "1 pessoa da equipe · até 400 conversas por mês" },
  { name: "Profissional", price: 347, line: "3 pessoas · até 1.000 conversas", highlight: true },
  { name: "Avançado", price: 597, line: "6 pessoas · até 3.000 conversas" },
];

export const atenda = {
  name: "Atenda",
  signupUrl: "https://atendimento.obomsobrinho.com.br/cadastro",
  termsUrl: "https://atendimento.obomsobrinho.com.br/termos",
  privacyUrl: "https://atendimento.obomsobrinho.com.br/privacidade",
  /** Botão do cabeçalho nesta página (no lugar do "Diagnóstico gratuito"). */
  headerCta: "Testar grátis",

  /** Menu do cabeçalho nesta página: só âncoras da própria página. */
  nav: [
    { label: "Como funciona", href: "#como-funciona" },
    { label: "Calculadora", href: "#calculadora" },
    { label: "Planos", href: "#planos" },
    { label: "Dúvidas", href: "#duvidas" },
  ],

  meta: {
    title: "Atenda: a central inteligente do seu WhatsApp",
    description:
      "O Atenda atende, qualifica e organiza cada cliente do seu WhatsApp até a venda. Teste grátis por 7 dias, sem cartão e sem reunião.",
  },

  /** 1. Primeira tela. */
  hero: {
    titleLead: "Não adianta atrair cliente se ele só recebe",
    titleAccent: "mensagem automática.",
    subtitle:
      "O Atenda conduz a conversa e agenda horários com base no que você ensinou. O que não sabe, confirma com você antes de responder.",
    primaryCta: "Testar grátis por 7 dias",
    calcLink: "Ver quanto sua empresa pode estar deixando de faturar",
    micro: "Sem cartão. Seu número de sempre.",
  },

  /** Os dois painéis lado a lado, logo abaixo do título. */
  compare: {
    caption: "A mensagem automática responde. Mas não atende.",
    today: {
      label: "Hoje",
      aria: "Conversa de hoje: a mensagem automática responde e a pessoa fica esperando",
      messages: [
        { kind: "cli", text: "Oi, vocês atendem amanhã cedo?", time: "21:12" },
        {
          kind: "auto",
          text: "Não estamos disponíveis no momento, mas responderemos assim que possível.",
          time: "21:12 · automático",
        },
        { kind: "cli", text: "??", time: "22:30" },
      ] as AtendaMsg[],
      note: "Resposta de verdade: 8:40 do dia seguinte.",
    },
    withAtenda: {
      label: "Com o Atenda",
      aria: "Conversa com o Atenda: ele oferece horários e marca",
      messages: [
        { kind: "cli", text: "Oi, vocês atendem amanhã cedo?", time: "21:12" },
        { kind: "ia", text: "Oi! Atendemos sim. Amanhã cedo tenho 8h, 9h ou 10h. Qual fica melhor?", time: "21:12" },
        { kind: "cli", text: "9h", time: "21:13" },
        { kind: "ia", text: "Marcado: amanhã às 9h. Te espero!", time: "21:13" },
      ] as AtendaMsg[],
    },
  },

  /** Tela do app usada na cena (rótulos dos campos). */
  app: {
    aiOn: "IA ligada",
    composer: "Escreva uma mensagem",
    aiLabel: "IA",
  },

  /** 2. A cena: o cliente pede urgência, o Atenda chama o dono e responde com a orientação dele. */
  call: {
    title: "Ele não inventa. Ele te chama.",
    close: "Ele responde o que sabe na hora. O que não sabe, confirma com você antes de responder.",
    ariaChat: "Demonstração: o Atenda pede ajuda, você orienta e ele responde",
    ariaPhone: "Celular do dono recebendo o aviso",
    customer: { initials: "AP", name: "Ana Paula", phone: "+55 (11) 95555-0102", tone: { bg: "#fde7ef", fg: "#9d2457" } },
    clock: "14:02",
    notif: {
      app: "WhatsApp",
      now: "agora",
      // Título igual ao do aviso real (crm/lib/avisos.ts).
      title: "A IA pediu sua ajuda",
      body: "Pedido: atendimento hoje, urgente.",
    },
    mob: {
      title: "Pedido de ajuda",
      who: "Ana Paula",
      now: "agora",
      summary: "Pediu atendimento hoje, urgente.",
      // Um dos rótulos reais de motivo do app (crm/lib/motivos.ts).
      tag: "Urgência",
      label: "SUA ORIENTAÇÃO PARA A IA",
      send: "Enviar orientação",
      sent: "Orientação enviada",
    },
    script: {
      question: "Consegue me atender hoje ainda? É urgente.",
      holding: "Vou ver com o responsável agora e já te falo.",
      guidance: "Encaixa às 17h.",
      answer: "Conseguimos às 17h. Pode ser?",
      opened: "PEDIDO DE AJUDA ABERTO",
      resolved: "PEDIDO RESOLVIDO",
    },
    steps: [
      'O cliente: "Consegue me atender hoje ainda? É urgente."',
      'O Atenda: "Vou ver com o responsável agora e já te falo."',
      'Seu celular vibra: "Pediram sua ajuda: atendimento hoje, urgente."',
      'Você responde numa frase: "Encaixa às 17h."',
      'O cliente recebe: "Conseguimos às 17h. Pode ser?"',
    ],
  },

  /** 3. Como começa. */
  start: {
    title: "Funciona no WhatsApp que você já usa.",
    text: "Você conecta lendo um QR code. Seu número continua o mesmo.",
    cta: "Testar grátis por 7 dias",
    micro: "Sem cartão",
  },

  /** 4. Calculadora. A conta mora em `lib/calculadora.ts`; aqui só os textos. */
  calc: {
    title: "Quanto sua empresa pode estar deixando de faturar?",
    defaults: { people: 20, period: "day" as Period, share: "half" as Share, ticket: 400 },
    q1: "Quantas pessoas novas chamam no seu WhatsApp?",
    periods: [
      { key: "day", label: "por dia" },
      { key: "week", label: "por semana" },
      { key: "month", label: "por mês" },
    ] as { key: Period; label: string }[],
    q2: "Em média, quantas ficam só na mensagem automática ou sem resposta na hora?",
    shares: [
      { key: "few", label: "poucas" },
      { key: "half", label: "metade" },
      { key: "most", label: "a maioria" },
    ] as { key: Share; label: string }[],
    q3: "Quanto vale um cliente novo para você, em média?",
    result: {
      lead: "Pela sua conta, sua empresa pode estar deixando de faturar",
      month: (low: string, high: string) => (low === high ? `cerca de ${low} por mês` : `entre ${low} e ${high} por mês`),
      clients: (low: number, high: number) =>
        low === high
          ? `${low} ${plural(low, "cliente que pode ter fechado", "clientes que podem ter fechado")} em outro lugar`
          : `de ${low} a ${high} clientes que podem ter fechado em outro lugar`,
      yearLabel: "No ano",
      year: (low: string, high: string) => (low === high ? `cerca de ${low}` : `entre ${low} e ${high}`),
      costLabel: "O Atenda custa",
      cost: (price: string) => `a partir de ${price} por mês`,
      cta: "Testar grátis por 7 dias",
      disclaimer: "Estimativa com os seus números, não promessa.",
    },
    /** Avisos de campo (texto de interface, não da copy v7). */
    hints: {
      people: "Digite um número inteiro, de 1 a 10.000.",
      ticket: "Digite um valor de R$ 1 a R$ 1.000.000.",
      waiting: "Preencha as três perguntas para ver a estimativa.",
      tooFew: "Com tão poucas pessoas, a estimativa fica abaixo de 1 cliente por mês.",
    },
    sources: [
      {
        text: "Nos EUA, 72% dos consumidores tendem a escolher a empresa que responde primeiro.",
        href: "https://www.moneypenny.com/us/resources/news/moneypenny-research-reveals-the-customer-caller-experience-gap",
      },
      {
        text: "No Brasil, 55% reclamam de resposta genérica que não resolve.",
        href: "https://mancheterio.com.br/atendimento-por-robos-gera-frustracao-e-dificulta-solucao-de-problemas-no-brasil/",
      },
    ],
    sourceLabel: "fonte",
    how: {
      summary: "Como a conta é feita",
      text: "Pessoas novas que chamam no mês × parte que só recebe a mensagem automática (poucas = 25%, metade = 50%, a maioria = 75%) × valor de um cliente novo. A conta considera que, de cada 10 pessoas que só recebem a mensagem automática, de 2 a 4 compram em outro lugar. É uma estimativa com os seus números, não uma promessa.",
    },
  },

  /** 5. O que muda na sua semana. */
  week: {
    label: "O que muda na sua semana",
    cards: [
      {
        title: "Ninguém sem resposta.",
        text: "Responde na hora, de noite e no fim de semana, e entende áudio.",
      },
      {
        title: "Horário marcado, se você trabalha com agenda.",
        text: "Pergunta o dia e o período, oferece até 3 horários, marca e remarca. Lembra a pessoa antes e pede confirmação.",
      },
      {
        title: "Tudo o que a pessoa mandou fica guardado.",
        text: "Fotos e documentos ficam na ficha dela.",
      },
      {
        title: "Você sabe quem precisa de você.",
        text: "Cada pedido de ajuda chega com quem chamou e o motivo.",
      },
      {
        title: "Você vê o que ele fez.",
        // Texto de reserva da copy v7: o painel do app não mostra "quanto chegou fora do horário" (ver relatório).
        text: "Cada conversa guardada e os números do atendimento no painel.",
      },
    ],
  },

  /** 6. Você no controle. */
  control: {
    label: "Você no controle",
    lines: ["Só responde com o que você ensinou.", "Você ou sua equipe assume qualquer conversa quando quiser."],
  },

  /** 7. Planos. Preços e limites iguais ao `PLANS` do app (crm/lib/billing.ts). */
  plans: {
    label: "Planos",
    bridge: "Compare com o que vale um cliente novo para você.",
    perMonth: "/mês",
    items: plans,
  },

  /** 8. Dúvidas: as seis novas primeiro, depois as de plano de antes, sem mudar. */
  faq: {
    label: "Dúvidas",
    items: [
      {
        q: "O cliente percebe que é automático?",
        a: "Se perguntarem, ele diz que é um atendimento automático: não finge ser uma pessoa. O que ele vê é a resposta na hora.",
      },
      {
        q: "E se ele responder errado?",
        a: "Ele só fala o que você ensinou. O que não sabe, confirma com você antes de responder.",
      },
      {
        q: "Já tenho mensagem automática ou robô de menu. Muda o quê?",
        a: "A mensagem automática pede para esperar e o robô de menu pede um número. O Atenda entende o que a pessoa escreveu, até em áudio, e responde.",
      },
      {
        q: "Funciona no meu tipo de negócio?",
        a: "Se você atende pelo WhatsApp, sim: ele responde com o que você ensinar (serviços, horários, endereço).",
      },
      {
        q: "Meu número corre risco?",
        a: "É o seu número de sempre, conectado por QR code, como no WhatsApp Web. O Atenda só responde quem te chamou: não faz disparo em massa.",
      },
      {
        q: "Quanto tempo até funcionar?",
        a: "São 4 passos. O último, conectar o WhatsApp, é feito pelo computador lendo o QR code.",
      },
      {
        q: "Quanto custa um atendente a mais?",
        a: "R$ 67 por mês cada, do primeiro ao terceiro além do seu plano. A partir do quarto, R$ 47.",
      },
      {
        q: "O que acontece se passar do limite do plano?",
        a: "O Atenda avisa quando você chega a 80% do mês. Se o limite da IA acabar, ela para de responder e o seu time segue atendendo. No mês seguinte, volta ao normal.",
      },
      { q: "Posso trocar de plano?", a: "Pode, pelo Perfil. Se descer de plano, ninguém da sua equipe é removido." },
      { q: "Posso cancelar quando quiser?", a: "Pode. Você continua usando até o fim do período já pago." },
    ] as AtendaFaq[],
  },

  /** 9. Fechamento. */
  final: {
    word: "Atenda",
    title: "Quando a próxima mensagem chegar fora do horário, quem vai responder?",
    cta: "Testar grátis por 7 dias",
    micro: "Sem cartão. Cancela quando quiser.",
  },

  bridge: {
    brand: "OBS",
    kicker: "Além do atendimento",
    title: "A sua operação precisa de um sistema do seu jeito?",
    text: "Agenda, pedidos, estoque e financeiro desenhados para a sua empresa. É o que a OBS faz.",
    cta: "Conhecer a OBS",
  },

  footer: {
    homeLabel: "Atenda, início",
    product: "um produto da OBS",
    links: { terms: "Termos de Uso", privacy: "Política de Privacidade", whatsapp: "WhatsApp", instagram: "Instagram" },
    whatsappMessage: "Oi! Vim pela página do Atenda e quero entender como funciona.",
    siteLabel: "obomsobrinho.com.br",
  },
};
