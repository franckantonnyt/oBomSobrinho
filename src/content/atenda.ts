/** Página do Atenda (/atenda): toda a copy da página mora aqui.
 *  Negócio e pessoas das cenas são fictícios (Lume Estética, clínica de estética). */

export type AtendaFaq = { q: string; a: string };

export type AtendaConv = {
  initials: string;
  name: string;
  time: string;
  preview: string;
  /** Cores do avatar (opcional). */
  tone?: { bg: string; fg: string };
  /** "Você:" em negrito antes do texto. */
  mine?: boolean;
};

export type AtendaAgendaEvent = {
  name: string;
  /** "13:00 Limpeza". */
  label: string;
  /** Linha da grade: 0 = 13h. */
  t: number;
  /** Duração em horas. */
  d: number;
  color: string;
};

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

const TRANSFER = "Transferir conversas entre atendentes";
const OBS_SETUP = "Montagem do agente com a OBS";
const rows = (setup: boolean) => [
  { label: TRANSFER, on: true },
  { label: OBS_SETUP, on: setup },
  { label: "IA que responde só com o que você ensinou", on: true },
  { label: "Pedido de ajuda com aviso no seu WhatsApp", on: true },
  { label: "Pipeline e Painel do atendimento", on: true },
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
    { label: "Produto", href: "#produto" },
    { label: "Pedidos de ajuda", href: "#te-chama" },
    { label: "Agente", href: "#ensina" },
    { label: "Planos", href: "#planos" },
    { label: "Dúvidas", href: "#duvidas" },
  ],

  meta: {
    title: "Atenda: a central inteligente do seu WhatsApp",
    description:
      "O Atenda atende, qualifica e organiza cada cliente do seu WhatsApp até a venda. Teste grátis por 7 dias, sem cartão e sem reunião.",
  },

  hero: {
    eyebrow: "IA no seu WhatsApp",
    titleLead: "A central inteligente do seu",
    titleAccent: "WhatsApp.",
    subtitle:
      "Atende, qualifica e organiza cada cliente até a venda. Você vê tudo o que ela responde e entra quando quiser.",
    primaryCta: "Testar grátis por 7 dias",
    secondaryCta: "Tirar dúvidas no WhatsApp",
    whatsappMessage: "Oi! Vim pela página do Atenda e quero entender como funciona.",
    micro: "7 dias grátis, sem cartão. Seu número de sempre.",
  },

  /** Tela do app usada nas cenas (rótulos do menu lateral e dos campos). */
  app: {
    business: "Lume Estética",
    sections: [
      { title: "ATENDIMENTO", items: ["Painel", "Pedidos", "Conversas", "Agenda"] },
      { title: "RELACIONAMENTO", items: ["Contatos", "Pipeline"] },
      { title: "CONFIGURAÇÃO", items: ["Agente", "Equipe"] },
    ],
    connected: "WhatsApp conectado",
    conversations: "Conversas",
    aiOn: "IA ligada",
    composer: "Escreva uma mensagem",
    aiLabel: "IA",
  },

  /** Cena 1: o cliente marca e a agenda recebe o horário. */
  agendaScene: {
    ariaLabel: "Demonstração: chega uma mensagem e a IA do Atenda responde",
    groups: {
      ai: "IA ATENDENDO",
      waiting: "ESPERANDO VOCÊ",
      team: "ASSUMIDAS PELO TIME",
    },
    pills: { all: "Todas", waiting: "Esperando 1", unanswered: "Sem resposta 1" },
    newConv: {
      initials: "MS",
      name: "Mariana Souza",
      phone: "+55 (11) 95555-0105",
      preview: "Queria marcar uma limpeza de pele",
      previewAi: "IA: Tem sim! Qual dia e período...",
      now: "agora",
    },
    others: {
      ai: [
        { initials: "+55", name: "+55 (11) 95555-0104", time: "10:17", preview: "Olá, vim pelo QR code!" },
      ],
      waiting: [
        {
          initials: "AP",
          name: "Ana Paula",
          time: "09:40",
          preview: "Qual o valor do laser?",
          tone: { bg: "#fde7ef", fg: "#9d2457" },
        },
      ],
      team: [
        {
          initials: "MR",
          name: "Marcos Ribeiro",
          time: "ontem",
          preview: "Seu horário de sábado está confirmado.",
          mine: true,
          tone: { bg: "#e4f2e8", fg: "#1f6b3a" },
        },
      ],
    } as Record<"ai" | "waiting" | "team", AtendaConv[]>,
    wantLabel: "O CLIENTE QUER",
    want: "Limpeza de pele",
    scheduled: "Agendado",
    toast: "Lembrete automático: quarta, 15h30",
    aiMark: "Marcado pela IA",
    script: {
      m1: "Oi! Queria marcar uma limpeza de pele. Tem horário essa semana?",
      a1: "Tem sim! Qual dia e período ficam melhor para você?",
      m2: "Quinta à tarde.",
      a2: "Na quinta à tarde tenho 14h, 15h30 ou 17h. Qual fica melhor?",
      m3: "15h30!",
      a3: "Pronto, Mariana! Quinta, 15h30, está marcado. Te mando um lembrete um dia antes.",
    },
    agenda: {
      title: "Agenda",
      range: "7 a 11 de dez.",
      days: [
        { dow: "SEG", n: 7 },
        { dow: "TER", n: 8 },
        { dow: "QUA", n: 9 },
        { dow: "QUI", n: 10 },
        { dow: "SEX", n: 11 },
      ],
      hours: ["13h", "14h", "15h", "16h", "17h"],
      /** Eventos fixos por dia (0 = segunda). A quinta (3) recebe o horário marcado pela IA. */
      events: [
        [
          { name: "Paula", label: "13:00 Limpeza", t: 0, d: 1, color: "#8b5cf6" },
          { name: "Renata", label: "15:00 Drenagem", t: 2, d: 1, color: "#10b981" },
        ],
        [
          { name: "Bruna", label: "14:00 Peeling", t: 1, d: 1, color: "#f59e0b" },
          { name: "Lívia", label: "16:30 Limpeza", t: 3.5, d: 1, color: "#8b5cf6" },
        ],
        [
          { name: "Carla", label: "13:30 Drenagem", t: 0.5, d: 1, color: "#10b981" },
          { name: "Tânia", label: "16:00 Massagem", t: 3, d: 1, color: "#3b82f6" },
        ],
        [
          { name: "Sofia", label: "13:00 Peeling", t: 0, d: 1, color: "#f59e0b" },
          { name: "Rita", label: "16:30 Retorno", t: 3.5, d: 0.5, color: "#94a3b8" },
        ],
        [
          { name: "Joana", label: "14:00 Massagem", t: 1, d: 1, color: "#3b82f6" },
          { name: "Elisa", label: "17:00 Limpeza", t: 4, d: 1, color: "#8b5cf6" },
        ],
      ] as AtendaAgendaEvent[][],
      free: [
        { label: "14:00", t: 1 },
        { label: "15:30", t: 2.5 },
        { label: "17:00", t: 4 },
      ],
      booked: { name: "Mariana", label: "15:30 Limpeza de pele", t: 2.5, d: 1, color: "#8b5cf6" } as AtendaAgendaEvent,
    },
  },

  /** Cena 2: "e te chama quando precisa". */
  call: {
    kicker: "Pedidos de ajuda",
    title: "E te chama quando precisa.",
    text: "Quando a IA não sabe, ela não inventa. Avisa o cliente, abre um pedido e manda um aviso para o seu WhatsApp. Você orienta em uma frase e ela responde.",
    ariaChat: "Demonstração: a IA pede ajuda, você orienta e ela responde",
    ariaPhone: "Celular do dono recebendo o aviso",
    customer: { initials: "AP", name: "Ana Paula", phone: "+55 (11) 95555-0102", tone: { bg: "#fde7ef", fg: "#9d2457" } },
    clock: "14:02",
    notif: {
      app: "WhatsApp",
      now: "agora",
      // Mesmo texto do aviso real (crm/lib/avisos.ts).
      title: "A IA pediu sua ajuda",
      body: "Ana Paula pediu o valor do pacote de depilação a laser.",
    },
    mob: {
      title: "Pedido de ajuda",
      who: "Ana Paula",
      now: "agora",
      summary: "Pediu o valor do pacote de depilação a laser e quer começar este mês.",
      tag: "Preço ou orçamento",
      label: "SUA ORIENTAÇÃO PARA A IA",
      send: "Enviar orientação",
      sent: "Orientação enviada",
    },
    script: {
      question: "Quanto fica o pacote de depilação a laser? Queria começar este mês.",
      holding: "Vou verificar esse valor com a equipe e já te retorno.",
      guidance: "Diga que o valor sai na avaliação e ofereça um horário.",
      answer: "O valor do pacote sai na avaliação, que é rápida. Quer que eu veja um horário para você?",
      opened: "PEDIDO DE AJUDA ABERTO",
      resolved: "PEDIDO RESOLVIDO",
    },
    steps: [
      "O cliente pergunta.",
      "A IA não sabe e abre um pedido.",
      "O aviso chega no seu WhatsApp.",
      "Você orienta em uma frase.",
      "A IA responde o cliente.",
    ],
    hint: "Toque num passo para ver na hora.",
  },

  /** Cena 3: ela só responde o que você ensinou. */
  teach: {
    kicker: "Agente e Conhecimento",
    title: "Ela só responde o que você ensinou.",
    text: "Você conta como a empresa funciona e envia os seus documentos. A IA responde com isso. O que não está ali, ela não inventa: pede ajuda para você.",
    ariaKnow: "Tela do Conhecimento: detalhes do negócio e documentos",
    ariaChat: "Conversa: a IA responde com o que aprendeu",
    know: {
      title: "Conhecimento",
      sub: "O que a IA usa para responder.",
      tabs: ["Detalhes do negócio", "Documentos"],
      details: [
        { k: "Empresa", v: "Lume Estética" },
        { k: "Horário", v: "Seg a sex, 9h às 19h. Sábado, 9h às 13h." },
        { k: "Endereço", v: "Rua das Flores, 120, Centro" },
        { k: "Pagamento", v: "Pix, cartão e boleto" },
      ],
      docsTitle: "DOCUMENTOS",
      readyDoc: { name: "Tabela de serviços.pdf", status: "Pronto para a IA usar", ok: "Pronto" },
      newDoc: { name: "Tratamentos faciais.pdf", sending: "Enviando...", status: "Pronto para a IA usar", ok: "Pronto" },
    },
    customer: { initials: "RL", name: "Rafael Lima", phone: "+55 (11) 95555-0106", tone: { bg: "#e7eefc", fg: "#2b4c9b" } },
    script: {
      q1: "Vocês abrem no sábado?",
      a1: "Abrimos sim! No sábado o horário é das 9h às 13h.",
      q2: "Como funciona a limpeza de pele? Quanto tempo leva?",
      consulted: "CONSULTOU TRATAMENTOS FACIAIS.PDF",
      a2: "Leva cerca de 1 hora: higienização, extração e máscara calmante. Depois, o ideal é evitar sol forte por 2 dias.",
    },
  },

  /** Bento: Pipeline, Painel, Equipe, Seu número de sempre. */
  bento: {
    kicker: "Organização",
    title: "E o resto do dia a dia, no lugar.",
    pipeline: {
      title: "Cada cliente no lugar certo.",
      text: "O card do cliente anda no Pipeline conforme a conversa avança.",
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
      text: "Você conecta o WhatsApp que a empresa já usa, lendo um QR code. Sem trocar de número.",
      steps: ["Abra o WhatsApp no celular da empresa", "Leia o QR code", "WhatsApp conectado"],
    },
  },

  /** Planos aprovados em 2026-12-04. Mudou preço ou limite no app? Muda aqui também. */
  plans: {
    kicker: "Planos",
    title: "Escolha pelo tamanho do seu atendimento.",
    around: "Cerca de",
    perMonth: "/mês",
    clientsUnit: "clientes por mês",
    /** As barras são proporcionais ao maior plano (mesma escala nos três). */
    scaleNote: "As barras usam a mesma escala nos três planos.",
    under: [
      "Todos os planos começam com 7 dias grátis, sem cartão.",
      "Passou de 80% do mês, o Atenda avisa. Se a IA acabar o limite, ela para e o seu time segue atendendo.",
      "Precisa de mais gente no time? Atendente a mais: R$ 67 por mês cada (do 4º extra em diante, R$ 47).",
    ],
    talk: { before: "Prefere conversar antes? ", link: "Fale com a gente.", message: "Oi! Vim pela página do Atenda e quero conversar antes de testar." },
    items: [
      {
        name: "Essencial",
        badge: "Para começar",
        who: "Você atende sozinho ou com mais uma pessoa.",
        price: 197,
        clients: 400,
        seats: 1,
        seatsLabel: "atendente além de você",
        rows: rows(false),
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
        rows: rows(false),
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
        rows: rows(true),
        cta: "Testar grátis",
      },
    ] as AtendaPlan[],
  },

  faq: {
    kicker: "Dúvidas",
    title: "Perguntas frequentes.",
    items: [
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
      {
        q: "Preciso trocar meu número de WhatsApp?",
        a: "Não. Você conecta o número que a sua empresa já usa, lendo um QR code.",
      },
      {
        q: "E se a IA não souber responder?",
        a: "Ela não inventa. Responde que vai verificar, abre um pedido para o seu time e segue atendendo enquanto isso.",
      },
      {
        q: "Posso assumir uma conversa?",
        a: "Pode. É só escrever na conversa pelo Atenda: a IA para de responder e a conversa fica com você.",
      },
      {
        q: "Preciso de reunião para começar?",
        a: "Não. Você cria a conta, conecta o WhatsApp e testa por 7 dias, sem cartão.",
      },
    ] as AtendaFaq[],
  },

  final: {
    word: "Atenda",
    title: ["Teste grátis por 7 dias.", "Sem reunião, sem cartão."],
    text: "Você vê tudo o que a IA responde e assume a conversa quando quiser.",
    points: ["Seu número de sempre", "Você vê tudo o que a IA responde"],
    cta: "Testar grátis por 7 dias",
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
    siteLabel: "obomsobrinho.com.br",
  },
};
