/** 03: IA na operação. Por segmento, a IA levanta o achado e o sistema já age.
 *  Exemplos ilustrativos, com dados fictícios. */
export type AiTone = "risk" | "money" | "time" | "up";

export type AiSegment = {
  tab: string;
  /** [tom, etiqueta, achado, contexto] */
  insights: readonly (readonly [AiTone, string, string, string])[];
  /** [ação, estado] */
  actions: readonly (readonly [string, string])[];
};

export const ai = {
  number: "03",
  kicker: "IA na operação",
  title: "Seu sistema não só registra. Ele antecipa.",
  lead: "Entender texto, áudio e documento todo sistema já faz. Aqui a IA vai além: qualifica quem tem mais chance de fechar, prevê falta, atraso e cancelamento antes de acontecer e avisa onde o dinheiro está escapando.",
  tabsLabel: "Segmentos",
  illustrative: "exemplo ilustrativo",
  foundLabel: "A IA levantou",
  doneLabel: "O sistema já fez",
  pillars: [
    { title: "Qualifica e prioriza", text: "O que vale mais vai para a frente da fila." },
    { title: "Antecipa", text: "Falta, atraso, prazo e cancelamento aparecem antes de virar prejuízo." },
    { title: "Recomenda", text: "O próximo passo já vem sugerido. Quem decide é a sua equipe." },
  ],
  note: "A previsão melhora com o histórico da sua operação. Nos primeiros meses, a IA trabalha com regras e aprende com o uso.",
  segments: [
    {
      tab: "Clínicas e consultórios",
      insights: [
        ["risk", "Risco de falta", "3 consultas de amanhã com risco alto de falta", "Histórico de faltas e confirmação pendente"],
        ["time", "Agenda ociosa", "Quinta à tarde com 5 horários vagos", "A lista de espera pode preencher"],
        ["money", "Receita parada", "12 pacientes pararam o tratamento há mais de 60 dias", "O retorno previsto não aconteceu"],
      ],
      actions: [
        ["Confirmação reforçada", "enviada"],
        ["Encaixe da lista de espera", "sugerido"],
        ["Campanha de retorno", "para aprovar"],
      ],
    },
    {
      tab: "Advocacia",
      insights: [
        ["time", "Prazo", "Publicação de hoje: prazo de 15 dias úteis", "Intimação para contestar, ação trabalhista"],
        ["risk", "Cláusula de risco", "2 cláusulas de risco no contrato de prestação de serviço", "Multa sem limite e foro desfavorável"],
        ["up", "Caso qualificado", "Caso novo: trabalhista, urgência alta", "Entra na frente da fila"],
      ],
      actions: [
        ["Tarefa para o responsável", "para confirmar"],
        ["Resumo do processo", "pronto"],
        ["Cláusulas marcadas", "para revisão"],
      ],
    },
    {
      tab: "Empresas de serviço",
      insights: [
        ["up", "Mais chance de fechar", "5 propostas com mais chance de fechar esta semana", "Pelo histórico de quem fechou antes"],
        ["risk", "Sinal de cancelamento", "Cliente com uso em queda há 3 semanas", "Padrão parecido com quem cancelou"],
        ["money", "Risco de atraso", "3 clientes com risco de atrasar o pagamento", "Atrasaram nos últimos meses"],
      ],
      actions: [
        ["Prioridade do comercial", "atualizada"],
        ["Alerta para o gestor", "enviado"],
        ["Lembrete antes do vencimento", "agendado"],
      ],
    },
  ] as readonly AiSegment[],
};
