export type FaqItem = {
  q: string;
  /** `{link}` marca onde entra o link da resposta (quando `link` existe). */
  a: string;
  link?: { label: string; href: string };
};

export const faq = {
  number: "07",
  kicker: "Antes de você perguntar",
  title: "Dúvidas que aparecem em quase toda conversa.",
  lead: "Se a sua não está aqui, manda no WhatsApp, a gente responde direto.",
  whatsapp: "WhatsApp",
  items: [
    {
      q: "Quanto demora pra entregar?",
      a: "Depende do escopo. Uma automação ou um site simples saem antes; um sistema completo leva mais. Na primeira conversa a gente te passa um prazo realista pro seu caso.",
    },
    {
      q: "Quanto custa em média?",
      a: "Cada projeto tem preço fechado, definido depois que a gente entende o seu caso. Depois da entrega, oferecemos uma mensalidade de manutenção e hospedagem. Na primeira conversa de 30 minutos a gente já consegue te dar uma faixa realista.",
    },
    {
      q: "Vocês trabalham com negócio pequeno ou só corporação?",
      a: "Trabalhamos com PMEs. Clínica de 2 pessoas, escritório com 5 advogados, e-commerce iniciante, todos cabem. O que pedimos é processo claro o suficiente pra modelar (mesmo que ainda esteja no caderno).",
    },
    {
      q: "Já uso uma ferramenta pronta (Trello, Bitrix, etc). Vale trocar?",
      a: "Depende. A gente avalia junto o que você já tem. Às vezes a melhor solução é conectar com o que você já usa em vez de trocar. Honestidade aqui é parte do jogo: se não fizer sentido mudar, a gente fala.",
    },
    {
      q: "Onde entra a IA?",
      a: "No seu sistema, a IA vai além de ler e responder: qualifica oportunidades, prevê falta, atraso e cancelamento, aponta risco em documento e recomenda o próximo passo. No nosso trabalho, ela acelera o desenho, a construção e os testes. Quem decide é sempre a sua equipe.",
    },
    {
      q: "E o suporte depois da entrega?",
      a: "Depois da entrega a gente continua junto: manutenção, hospedagem e ajustes, conforme combinado no contrato. Não é “entregamos e somem”: sistemas bons crescem com o negócio.",
    },
    {
      q: "Posso mudar/expandir depois?",
      a: "Sim, o sistema é desenhado em módulos, justamente para crescer. O que fica com quem, e o que dá para levar para outro fornecedor, a gente deixa claro por escrito antes de começar.",
    },
    {
      q: "E se eu só quiser atendimento por IA no WhatsApp?",
      a: "Para isso existe o Atenda, um produto à parte, com página própria e teste grátis de 7 dias: {link}. A OBS entra quando o problema é o que acontece depois da conversa: pedido, agenda, cobrança, painel.",
      link: { label: "obomsobrinho.com.br/atenda", href: "/atenda" },
    },
  ] as FaqItem[],
};
