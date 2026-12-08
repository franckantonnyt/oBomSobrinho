import { atenda } from "@/content/atenda";
import { consent } from "@/content/consent";
import { seo } from "@/content/seo";
import { site } from "@/content/site";

/** Privacy policy copy (public text: Franck approves any change). Written from what the code does:
 *  `components/layout/Consent.tsx` and `lib/analytics.ts`. Update `updated` whenever the text changes.
 *  No razão social, CNPJ, address, retention period or encarregado: none was provided. */

type Block =
  | { p: string }
  | { ul: readonly string[] }
  | { links: readonly { label: string; href: string }[] };

const email = seo.business.email;
const phone = seo.business.telephone;

export const privacidade = {
  meta: {
    title: "Política de privacidade",
    description:
      "Como o site da OBS trata dados pessoais: contato por WhatsApp e e-mail, cookies de medição só depois do seu aceite, hospedagem e seus direitos pela LGPD.",
  },
  /** The menu anchors point at the home page, because this page has no such sections. */
  nav: site.nav.map((l) => (l.href.startsWith("#") ? { ...l, href: `/${l.href}` } : l)),

  kicker: "Privacidade",
  title: "Política de privacidade",
  updatedLabel: "Última atualização",
  updated: "7 de dezembro de 2026",
  intro:
    "Esta página explica, em linguagem simples, como o site da O Bom Sobrinho (OBS) trata dados pessoais. Ela vale para a home e para a página do Atenda. O aplicativo do Atenda tem política própria, indicada mais abaixo.",

  sections: [
    {
      id: "responsavel",
      title: "Quem é o responsável",
      body: [
        { p: "O responsável pelo tratamento dos dados neste site é O Bom Sobrinho (OBS). Para qualquer assunto de privacidade, escreva para o e-mail abaixo." },
        { links: [{ label: email, href: `mailto:${email}` }] },
      ],
    },
    {
      id: "contato",
      title: "O que o site coleta e como você fala com a gente",
      body: [
        { p: "O site não tem formulário, não pede cadastro e não pede seus dados para você navegar. O contato é sempre iniciativa sua, por um destes canais:" },
        {
          ul: [
            `WhatsApp: os botões do site abrem uma conversa com o número ${phone}, com uma mensagem já escrita que você pode alterar antes de enviar. O site só abre o link e não recebe a sua mensagem. O que você enviar passa pelo WhatsApp (Meta), que tem política própria.`,
            `E-mail: ao escrever para ${email}, a mensagem passa pelo seu provedor de e-mail e pelo Gmail (Google).`,
          ],
        },
        { p: "Usamos o que você nos manda (como nome, número, e-mail e o conteúdo da conversa) para responder, entender a sua necessidade e, se for o caso, fazer uma proposta." },
      ],
    },
    {
      id: "cookies",
      title: "Cookies e medição de visitas",
      body: [
        { p: `Na primeira visita, o site pergunta se pode medir as visitas ("${consent.accept}" ou "${consent.reject}"). Sem o seu aceite, nenhuma ferramenta de medição que usa cookies é carregada e nenhum cookie de medição é gravado.` },
        { p: "O que fica guardado para lembrar a sua escolha:" },
        {
          ul: [
            'No armazenamento local do seu navegador, em um item chamado "obs-consent", com o valor "granted" (aceito) ou "denied" (recusado).',
            "Esse dado fica só no seu aparelho: não é enviado a nenhum servidor da OBS. O site não define prazo de validade, então ele fica até você mudar a escolha ou limpar os dados do navegador.",
          ],
        },
        { p: "O que passa a carregar se você aceitar:" },
        {
          ul: [
            "Google Analytics 4 (Google): conta as visitas, mostra quais páginas são vistas e como as pessoas chegam ao site, para a OBS entender o que funciona e melhorar o site. Grava os cookies _ga e _ga_* (com um código do site no fim do nome). Os recursos de publicidade do Google ficam desligados (Consent Mode v2: armazenamento de anúncios, dados de usuário para anúncios e personalização de anúncios negados).",
            "Meta Pixel (Meta): registra as visitas às páginas do site e grava o cookie _fbp, para a OBS medir o resultado da sua divulgação nas plataformas da Meta, como Instagram e Facebook.",
          ],
        },
        { p: "Para funcionar, essas ferramentas fazem o seu navegador se conectar aos servidores do Google (googletagmanager.com) e da Meta (connect.facebook.net), que recebem dados como o seu endereço IP, o tipo de navegador e as páginas visitadas, e podem tratá-los fora do Brasil, conforme a política de cada empresa. Se você recusar, nada disso é carregado." },
        { p: "Além disso, contamos as visitas sem cookies e sem identificar você, com o Vercel Web Analytics. Contam-se apenas a página visitada, o site de origem, o país, o tipo de aparelho e o navegador. Essa contagem não depende da sua escolha acima e não grava nada no seu aparelho." },
        { p: "Como mudar a sua escolha:" },
        {
          ul: [
            `Clique em "${consent.reopen}", no rodapé do site, para reabrir o aviso e escolher de novo.`,
            "Se você recusar depois de ter aceitado, a medição é desligada e o site apaga os cookies _ga, _ga_* e _fbp que estiverem no seu navegador.",
            "Você também pode apagar os cookies e os dados do site nas configurações do navegador. Nesse caso o aviso volta a aparecer.",
          ],
        },
      ],
    },
    {
      id: "hospedagem",
      title: "Hospedagem",
      body: [
        { p: "O site é hospedado na Vercel. Como em qualquer hospedagem, ela gera registros técnicos de acesso, como endereço IP, data e hora, página pedida e informações do navegador, para entregar o site e manter a sua segurança. A Vercel pode tratar esses dados fora do Brasil, conforme a sua própria política." },
      ],
    },
    {
      id: "atenda",
      title: "O aplicativo do Atenda",
      body: [
        { p: "O Atenda tem um aplicativo, em atendimento.obomsobrinho.com.br, com cadastro e login. Os dados de quem usa o aplicativo são tratados conforme a política de privacidade do próprio Atenda, que é separada desta." },
        { links: [{ label: "Política de privacidade do Atenda", href: atenda.privacyUrl }] },
      ],
    },
    {
      id: "direitos",
      title: "Seus direitos",
      body: [
        { p: "A Lei Geral de Proteção de Dados (LGPD, Lei nº 13.709/2018, art. 18) garante a você, em relação aos seus dados pessoais:" },
        {
          ul: [
            "confirmar se existe tratamento dos seus dados;",
            "acessar os dados;",
            "corrigir dados incompletos, inexatos ou desatualizados;",
            "pedir a anonimização, o bloqueio ou a eliminação de dados desnecessários, excessivos ou tratados em desacordo com a lei;",
            "pedir a portabilidade dos dados;",
            "pedir a eliminação dos dados tratados com o seu consentimento;",
            "saber com quem os dados foram compartilhados;",
            "saber que você pode não dar o consentimento e quais as consequências disso;",
            "revogar o consentimento a qualquer momento.",
          ],
        },
        { p: `Para exercer qualquer um desses direitos, escreva para ${email}. Os dados que ficam com Google, Meta, WhatsApp ou Vercel também podem ser pedidos diretamente a essas empresas. Você ainda pode levar uma reclamação à Autoridade Nacional de Proteção de Dados (ANPD).` },
        { links: [{ label: email, href: `mailto:${email}` }] },
      ],
    },
    {
      id: "mudancas",
      title: "Mudanças nesta política",
      body: [
        { p: "Podemos atualizar esta política. A data da última atualização fica no topo desta página." },
      ],
    },
  ] as readonly { id: string; title: string; body: readonly Block[] }[],
} as const;
