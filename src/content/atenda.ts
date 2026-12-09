/** Página do Atenda (/atenda): toda a copy da página mora aqui. Texto da versão v7.2, aprovada em 2026-12-09.
 *  Nomes das pessoas das cenas são fictícios. Nunca travessão nos textos. */

export type AtendaFaq = { q: string; a: string };

export type AtendaPlan = {
  name: string;
  badge: string;
  who: string;
  price: number;
  clients: number;
  seats: number;
  seatsLabel: string;
  /** Linhas que o plano não inclui aparecem apagadas. */
  rows: { label: string; on: boolean }[];
  highlight?: boolean;
  cta: string;
};

export type AtendaMsg = { kind: "cli" | "ia" | "auto"; text: string; time: string };

/** Linhas dos planos, como em `crm/lib/billing.ts`: transferir conversas só do Profissional em diante
 *  (Essencial tem `atribuicao: false`); a montagem do agente pela OBS é só do Avançado. */
const rows = (transfer: boolean, setup: boolean) => [
  { label: "IA que responde só com o que você ensinou", on: true },
  { label: "Pedido de ajuda com aviso no seu WhatsApp", on: true },
  { label: "Pipeline e Painel do atendimento", on: true },
  { label: "Transferir conversas entre atendentes", on: transfer },
  { label: "A OBS monta o agente junto com você", on: setup },
];

export const atenda = {
  name: "Atenda",
  signupUrl: "https://atendimento.obomsobrinho.com.br/cadastro",
  termsUrl: "https://atendimento.obomsobrinho.com.br/termos",
  privacyUrl: "https://atendimento.obomsobrinho.com.br/privacidade",
  /** Botão do cabeçalho nesta página (no lugar do "Diagnóstico gratuito"). */
  headerCta: "Testar grátis",

  /** Âncoras da página. Os ids antigos (te-chama, ensina, organiza) seguem valendo para links já publicados. */
  anchors: { how: "como-funciona", calc: "calculadora", plans: "planos", faq: "duvidas", more: "organiza" },
  /** Ids que existiam antes da v7 e agora apontam para a seção mais próxima. */
  legacyAnchors: { call: ["te-chama", "ensina"] },

  /** Menu do cabeçalho nesta página: só âncoras da própria página. */
  nav: [
    { label: "Como funciona", href: "#como-funciona" },
    { label: "Calculadora", href: "#calculadora" },
    { label: "Planos", href: "#planos" },
    { label: "Dúvidas", href: "#duvidas" },
  ],

  meta: {
    title: "Atenda: atendimento no WhatsApp que responde e agenda",
    description:
      "A mensagem automática responde, mas não atende. O Atenda conduz a conversa no WhatsApp, agenda horários e confirma com você o que não sabe. 7 dias grátis.",
  },

  /** 1. Primeira tela. */
  hero: {
    titleLead: "Não adianta atrair cliente se ele só recebe",
    titleAccent: "mensagem automática.",
    subtitle:
      "O Atenda conduz a conversa e agenda horários com base no que você ensinou. O que não sabe, confirma com você antes de responder.",
    primaryCta: "Testar grátis por 7 dias",
    calcLink: "Ver quanto sua empresa pode estar deixando de faturar",
  },

  /** Os dois celulares lado a lado, logo abaixo do título. Conversa ilustrativa. */
  compare: {
    caption: "A mensagem automática responde. Mas não atende.",
    contact: "Sua empresa",
    online: "online",
    typing: "digitando...",
    field: "Mensagem",
    today: {
      label: "Sem o Atenda",
      aria: "Conversa sem o Atenda: a mensagem automática responde e o cliente fica sem resposta até de manhã",
      messages: [
        { kind: "cli", text: "Oi, vocês atendem amanhã cedo?", time: "21:12" },
        {
          kind: "auto",
          text: "Não estamos disponíveis no momento, mas responderemos assim que possível.",
          time: "21:12 · automático",
        },
        { kind: "cli", text: "??", time: "22:30" },
      ] as AtendaMsg[],
      badge: "Cliente sem resposta até 8:40",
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
      badge: "Horário marcado às 21:13",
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
    kicker: "Pedidos de ajuda",
    title: "Ele não inventa. Ele te chama.",
    text: "Quando a IA não sabe, ela não inventa. Avisa o cliente, abre um pedido e manda um aviso para o seu WhatsApp. Você orienta em uma frase e ela responde.",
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
    /** Cada passo: o quem e o que foi dito. O aviso chega no WhatsApp; a resposta sai pelo app ("Orientar a IA"). */
    steps: [
      { who: "O cliente", say: "Consegue me atender hoje ainda? É urgente." },
      { who: "O Atenda", say: "Vou ver com o responsável agora e já te falo." },
      { who: "O aviso chega no seu WhatsApp", say: "Pediram sua ajuda: atendimento hoje, urgente." },
      { who: "Você responde no Atenda, numa frase", say: "Encaixa às 17h." },
      { who: "O cliente recebe", say: "Conseguimos às 17h. Pode ser?" },
    ],
  },

  /** 3. Calculadora. A conta mora em `lib/calculadora.ts`; aqui só os textos. */
  calc: {
    title: "Quanto sua empresa pode estar deixando de faturar?",
    defaults: { people: 20, share: 5, ticket: 400 },
    lead: "Você consegue responder todo mundo que chama sua empresa?",
    q1: "Quantas pessoas chamam sua empresa no WhatsApp por dia?",
    perDay: "por dia",
    less: "Menos uma pessoa por dia",
    more: "Mais uma pessoa por dia",
    q2: "De cada 10 pessoas que chamam sua empresa, quantas ficam sem resposta?",
    q2Help: "Quem só recebe a mensagem automática também conta.",
    /** Valor do controle deslizante, lido por quem usa leitor de tela. */
    shareValue: (n: number) => `${n} de 10`,
    q3: "Em média, quanto um cliente gasta na sua empresa?",
    result: {
      label: "Por ano, sua empresa pode estar deixando de faturar",
      month: (amount: string) => `${amount} por mês`,
      cta: "Testar grátis por 7 dias",
    },
    /** Avisos de campo (texto de interface, não da copy). */
    hints: {
      people: "Digite um número inteiro, de 1 a 10.000.",
      ticket: "Digite um valor de R$ 1 a R$ 1.000.000.",
      waiting: "Preencha as perguntas para ver a estimativa.",
    },
    sources: [
      {
        text: "Nos EUA, 72% dos consumidores tendem a escolher a empresa que responde primeiro.",
        // Nome como aparece na página da fonte ("the Moneypenny survey").
        name: "Moneypenny",
        href: "https://www.moneypenny.com/us/resources/news/moneypenny-research-reveals-the-customer-caller-experience-gap",
      },
      {
        text: "No Brasil, 55% reclamam de resposta genérica que não resolve.",
        // A matéria da Rádio Manchete Rio cita o "levantamento da Locaweb".
        name: "Locaweb",
        href: "https://mancheterio.com.br/atendimento-por-robos-gera-frustracao-e-dificulta-solucao-de-problemas-no-brasil/",
      },
    ],
  },

  /** Bento: Pipeline, Painel, Equipe, Seu número de sempre. */
  bento: {
    kicker: "Organização",
    title: "Enquanto ele atende, o resto se organiza sozinho.",
    pipeline: {
      title: "Ele qualifica cada cliente sozinho.",
      text: "Pela conversa, ele move o card no Pipeline. Você só confere.",
      /** Etiqueta no card enquanto ele anda. */
      tag: "Movido pela IA",
      columns: [
        { name: "NOVO", cards: [{ name: "+55 (11) 95555-0104", note: "Veio pelo QR code" }] },
        { name: "QUALIFICADO", cards: [{ name: "Marcos Ribeiro", note: "Pacote de laser" }] },
        { name: "AGUARDANDO", cards: [{ name: "Ana Paula", note: "Valor do laser" }] },
        { name: "FECHADO", cards: [{ name: "Carla Souza", note: "Drenagem" }] },
      ],
      moving: { name: "Juliana Costa", note: "Peeling" },
    },
    panel: {
      title: "Você sabe o que aconteceu.",
      text: "O Painel mostra o que a IA resolveu, até fora do horário.",
      // Número fictício, só para a cena.
      value: 214,
      label: "mensagens respondidas fora do horário neste mês",
      bars: [35, 52, 44, 68, 58, 80, 100],
    },
    team: {
      title: "Você entra quando quiser.",
      text: "Assuma a conversa ou passe para alguém do time.",
      customer: "Juliana",
      rows: [
        { initials: "IA", name: "IA do Atenda", bg: "#2e1065", fg: "#d8b4fe" },
        { initials: "VC", name: "Você", bg: "#14532d", fg: "#86efac" },
        { initials: "CS", name: "Carla, do time", bg: "#7c2d12", fg: "#fdba74" },
      ],
      take: "Assumir",
      transfer: "Transferir",
    },
    number: {
      title: "Seu número de sempre.",
      text: "Funciona no WhatsApp que você já usa. Você conecta lendo um QR code e seu número continua o mesmo.",
      steps: ["Abra o WhatsApp no celular da empresa", "Leia o QR code", "WhatsApp conectado"],
    },
    /** Dois cards só de texto, da copy v7: entram numa terceira fila, no mesmo estilo. */
    extras: [
      {
        title: "Horário marcado, se você trabalha com agenda.",
        text: "Pergunta o dia e o período, oferece até 3 horários, marca e remarca. Lembra a pessoa antes e pede confirmação.",
      },
      {
        title: "Você sabe quem precisa de você.",
        text: "Cada pedido de ajuda chega com quem chamou e o motivo.",
      },
    ],
  },

  /** Planos aprovados em 2026-12-04. Mudou preço ou limite no app (crm/lib/billing.ts)? Muda aqui também. */
  plans: {
    kicker: "Planos",
    title: "Escolha pelo tamanho do seu atendimento.",
    around: "Cerca de",
    perMonth: "/mês",
    clientsUnit: "clientes por mês",
    /** Dito só para leitor de tela, nas linhas apagadas. */
    notIncluded: "não incluso",
    items: [
      {
        name: "Essencial",
        badge: "Para começar",
        who: "Você atende sozinho ou com mais uma pessoa.",
        price: 197,
        clients: 400,
        seats: 1,
        seatsLabel: "atendente além de você",
        rows: rows(false, false),
        cta: "Testar grátis",
      },
      {
        name: "Profissional",
        badge: "Recomendado",
        who: "Você tem uma pequena equipe atendendo junto.",
        price: 347,
        clients: 1000,
        seats: 3,
        seatsLabel: "atendentes além de você",
        rows: rows(true, false),
        highlight: true,
        cta: "Testar grátis por 7 dias",
      },
      {
        name: "Avançado",
        badge: "Mais completo",
        who: "Seu atendimento tem volume e uma equipe de verdade.",
        price: 597,
        clients: 3000,
        seats: 6,
        seatsLabel: "atendentes além de você",
        rows: rows(true, true),
        cta: "Testar grátis",
      },
    ] as AtendaPlan[],
  },

  /** Dúvidas: as seis novas primeiro, depois as de plano de antes, sem mudar. */
  faq: {
    kicker: "Dúvidas",
    title: "Perguntas frequentes.",
    items: [
      {
        q: "O cliente percebe que é automático?",
        a: "Se perguntarem, ele diz que é o assistente da empresa: não finge ser uma pessoa. O que ele vê é a resposta na hora.",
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

  /** Fechamento. */
  final: {
    word: "Atenda",
    title: "Quando a próxima mensagem chegar fora do horário, quem vai responder?",
    cta: "Testar grátis por 7 dias",
    micro: "Sem cartão. Seu número de sempre.",
  },

  footer: {
    homeLabel: "Atenda, início",
    product: "um produto da OBS",
    links: { terms: "Termos de Uso", privacy: "Política de Privacidade", whatsapp: "WhatsApp", instagram: "Instagram" },
    whatsappMessage: "Oi! Vim pela página do Atenda e quero entender como funciona.",
    siteLabel: "obomsobrinho.com.br",
  },
};
