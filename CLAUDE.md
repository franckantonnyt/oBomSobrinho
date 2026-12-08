# CLAUDE.md — OBS Site Institucional

Site institucional **OBS (O Bom Sobrinho)** — agência que constrói sistemas sob medida, automações e agentes de WhatsApp para PMEs. Single-page, dark-first, otimizado pra conversão por WhatsApp (sem formulário).

## Stack

- **Next.js 15** (App Router) + **React 19**
- **TypeScript** estrito (`strict: true`)
- **Tailwind CSS v4** — CSS-first via `@theme` em `src/app/globals.css` (sem `tailwind.config`)
- **Framer Motion** — animações pontuais (Hero word-by-word)
- **Scroll-driven CSS animations** (`animation-timeline: view()`) — Chrome/Edge 115+, com fallback gracioso
- **Lucide React** — ícones
- **next/font**: Space Grotesk (display) + Manrope (body) + JetBrains Mono (mono)
- 100% **SSG** — roda como estático em qualquer CDN

## Comandos

```bash
npm install
npm run dev         # http://localhost:3000
npm run dev:clean   # limpa .next/tsconfig.tsbuildinfo e roda dev
npm run build       # build de produção
npm run start       # serve build
npm run lint        # ESLint (next lint)
npm run typecheck   # tsc --noEmit
npm test            # vitest (testes puros de src/lib)
npm run clean       # apaga .next + tsbuildinfo
```

## Estrutura real

```
src/
├── app/
│   ├── globals.css        # @theme tokens + keyframes
│   ├── home.css           # estilos da home, aninhados em .obs (keyframes obs-*)
│   ├── layout.tsx         # metadata base, fonts, banner de cookies
│   ├── page.tsx           # composição das seções
│   ├── atenda/            # página do Atenda (ver abaixo)
│   ├── robots.ts
│   └── sitemap.ts
├── components/
│   ├── layout/            # Navbar, Footer (com a marca em partículas), PageShell (Lenis)
│   ├── sections/          # Hero, Manifesto, Bottlenecks, AiSection, Transformation,
│   │                      # OperationFlow, HowItWorks, Faq, FinalCta, FloatingCta, HomeEffects
│   ├── ui/                # Ico, Vg (vinhetas), RevealTitle, WaLink
│   ├── visuals/           # HeroBackground (fundo fixo das duas páginas), WordmarkParticles
│   └── atenda/            # seções do /atenda
├── content/               # toda a copy em objetos TS tipados
│   ├── site.ts            # nome, navbar, canais, linha legal
│   ├── hero.ts  manifesto.ts  bottlenecks.ts  ai.ts  transformation.ts
│   ├── operationFlow.ts  howItWorks.ts  faq.ts  finalCta.ts
│   └── atenda.ts          # copy do /atenda
└── lib/
    ├── cn.ts              # clsx + tailwind-merge
    ├── smoothScroll.ts    # scrollToY via Lenis (ou scroll nativo)
    ├── useScene.ts        # cenas do /atenda
    └── whatsapp.ts        # buildWhatsAppUrl + getContactEmail
```

**Ordem das seções na home** (`src/app/page.tsx`):
Hero → 01 Manifesto → 02 Bottlenecks (trilho horizontal fixo) → 03 AiSection → 04 Transformation (antes/depois) → 05 OperationFlow → 06 HowItWorks → 07 Faq → FinalCta → Footer.

**Estilo da home**: `src/app/home.css` (portado do protótipo R7), aninhado em `.obs` para não brigar com as camadas do Tailwind (CSS sem camada ganha delas). Classe que o React controla (`className`) nunca é alternada à mão no mesmo elemento: use `data-in` / `data-run`. Lenis e a classe `ready` vêm do `PageShell` (`scope="obs"` ou `"atd"`). Efeitos por rolagem usam listener de scroll simples; loops e canvas só rodam visíveis (IntersectionObserver) e `prefers-reduced-motion` mostra o estado final.

**Página do Atenda** (`src/app/atenda/page.tsx`, copy em `src/content/atenda.ts`, estilos em `src/app/atenda/atenda.css`, todos aninhados em `.atd` para não vazar): hero com a cena da agenda e as seções "te chama" (celular + 5 passos clicáveis), "ensina" (PDF), bento, planos, FAQ e fechamento com o nome em partículas, tudo em `src/components/atenda/`. As telas simuladas são do app em Light; cada cena é um script async (`lib/useScene.ts`: relógio que para ao desmontar, loop só enquanto visível, estado final parado com `prefers-reduced-motion`). Framer Motion só no que depende da rolagem (inclinação do quadro do hero, palavras do título); rolagem suave com Lenis no mouse (nativa no toque, via `PageShell`). Fundo: `HeroBackground` fixo, o mesmo da home. Antes do rodapé há um cartão-ponte para a OBS (`Bridge`); o rodapé tem contexto de empilhamento próprio (`position:relative; z-index:1`) para ficar acima do fundo fixo. Preços dos planos copiados do protótipo aprovado em 2026-12-05 (`crm/lib/billing.ts` é a fonte no app). O CTA principal leva ao cadastro do app (`atendimento.obomsobrinho.com.br/cadastro`), não ao WhatsApp. O menu usa âncoras da própria página.

## Como a copy funciona

**Regra-mãe**: nenhum texto vai hardcoded em JSX. Tudo vem de `src/content/*.ts`.

Trocar a headline do hero é mexer em **um arquivo só**:

```ts
// src/content/hero.ts
export const hero = {
  titleLead: "Processos manuais criam gargalos.",
  titleAccent: "Fluxos inteligentes escalam.",
  // ...
};
```

Adicionar uma pergunta ao FAQ → editar o array `items` em `src/content/faq.ts`. Mesma lógica para serviços, personas etc.

## Design tokens

Tudo em `src/app/globals.css` no bloco `@theme`. Trocar a cor primária = uma linha:

```css
@theme {
  --color-bg:        #0a0a0f;   /* fundo */
  --color-brand:     #6b21e8;   /* roxo principal */
  --color-accent:    #a855f7;   /* destaque */
  --color-wa:        #25d366;   /* verde WhatsApp */
  --font-display:    "Space Grotesk", "Manrope", sans-serif;
  --font-sans:       "Manrope", ui-sans-serif, ...;
}
```

Utilities customizadas (também em `globals.css`):
- `container-page` — wrapper centralizado, max-width 1200px
- `glow-ring` — sombra/borda roxa padrão dos cards
- `btn-shimmer` — sweep de brilho no hover dos CTAs
- `reveal` / `reveal-pop` (+ delays `-d1`, `-d2`, `-d3`) — entrada por scroll

## Animações — onde mora cada coisa

| Tipo | Onde | Quando usar |
| --- | --- | --- |
| Hero headline word-by-word | `components/visuals/HeroHeadline.tsx` (Framer Motion) | Só no título do Hero |
| Mesh radial gradient (hero bg) | `components/visuals/MeshBackground.tsx` | Decorativo, só no Hero |
| Constelação da operação | `components/visuals/OperationConstellation.tsx` + keyframes `constel-*` | OperationFlow / coluna direita do Hero |
| Scroll-reveal genérico | classes `reveal`, `reveal-d1/d2`, `reveal-pop*` | Qualquer seção que precise aparecer ao entrar na viewport |
| Hero entrada (eyebrow, sub, CTAs) | classe `hero-item` + `animationDelay` inline | Só no Hero |
| Hover shimmer dos CTAs | classe `btn-shimmer` | Botões primários |

**Sempre respeitar `prefers-reduced-motion: reduce`** — todas as animações têm fallback no final do `globals.css`. Ao adicionar nova animação, incluir o reset no bloco `@media (prefers-reduced-motion: reduce)`.

## WhatsApp = ação principal

CTA central do site. URL gerada por `buildWhatsAppUrl(message)`:

- Número vem de `NEXT_PUBLIC_WHATSAPP_NUMBER` (formato internacional, sem `+` nem espaço)
- Mensagem default em `whatsapp.ts`; cada CTA pode passar uma específica (ex.: `hero.primaryMessage`)
- Componente: `components/ui/WaLink.tsx` — variantes `premium` / `outline`, opção `small`

Não criar formulários de contato. A intenção é abrir o WhatsApp direto.

## Variáveis de ambiente

Copiar `.env.example` → `.env`:

```bash
NEXT_PUBLIC_WHATSAPP_NUMBER=5511987654321
NEXT_PUBLIC_CONTACT_EMAIL=obomsobrinho@gmail.com
NEXT_PUBLIC_SITE_URL=https://obomsobrinho.com.br
NEXT_PUBLIC_GTM_ID=                          # opcional
```

Todas são `NEXT_PUBLIC_*` por design — site é estático, sem backend.

## Convenções de código

- **Path alias**: `@/*` → `src/*`
- **Strict TS**: nada de `any` implícito; tipar arrays de copy com `as Type[]` (ver `services.ts`, `faq.ts`)
- **Server Components por padrão** — só marcar `"use client"` quando a seção precisar de hooks/Framer Motion (ex.: `HeroHeadline`)
- **Componentes em PascalCase**, content modules em camelCase
- **Tailwind**: usar utilities; tokens vão pelo `@theme` (`text-fg`, `bg-bg`, `border-border`), não cores hardcoded
- **Evitar criar componentes novos** quando uma utility/classe resolve — o site é pequeno e composto por seções planas

## SEO & Acessibilidade

- Metadata base em `app/layout.tsx`; canonical, OG e Twitter por página via `pageMetadata()` em `src/lib/seo.ts` (o `openGraph` da página substitui o do layout, não mescla)
- `sitemap.xml` e `robots.txt` gerados via `app/sitemap.ts` e `app/robots.ts`
- OG image por página: `src/app/opengraph-image.tsx` e `src/app/atenda/opengraph-image.tsx` (1200×630, geradas no build; copy em `src/content/seo.ts`)
- JSON-LD em `src/lib/jsonLd.ts` (ProfessionalService na home, SoftwareApplication no /atenda, FAQPage nas duas, tudo derivado de `src/content`)
- Medição (GA4 e Meta Pixel) só carrega depois do aceite no banner de cookies (`src/components/layout/Consent.tsx`) e só se `NEXT_PUBLIC_GA_ID` / `NEXT_PUBLIC_META_PIXEL_ID` existirem; sem IDs não há banner nem script
- Contagem de visitas sem cookie: Vercel Web Analytics (`components/layout/VisitCount.tsx`, montado no layout), roda SEM esperar o banner; `beforeSend` (`pathOnly` em `src/lib/visitCount.ts`) corta query string e hash, só o caminho sai. Precisa ser ativado em Analytics no painel da Vercel
- A escolha do banner é o cookie compartilhado `obs-consent` (`accepted`/`rejected`, `Domain=.obomsobrinho.com.br` em produção, host-only em localhost e previews, 180 dias, Lax, Secure em https), o mesmo que o app Atenda lê; o `localStorage` antigo (`granted`/`denied`) é lido uma vez e migrado. Regras em `src/lib/attribution.ts`
- Funil site -> app: `components/layout/Attribution.tsx` (sempre montado, não depende de consentimento) repassa `utm_*`, `gclid` e `fbclid` (da URL atual ou da primeira entrada da sessão, em `sessionStorage`) para todo link ao `/cadastro` do app. Com consentimento, o clique nesse link envia GA4 `clique_testar_gratis` + Pixel `Lead`, e o clique em `wa.me` envia Pixel `Contact` (o `clique_whatsapp` do GA4 é derivado pelo próprio GA4, não enviar por código). Sem dado pessoal nos eventos
- Lighthouse-alvo ≥95 em Performance/Accessibility/Best Practices/SEO
- Foco visível com outline em accent (ver `globals.css`)
- Navegação 100% por teclado; navbar com âncoras (`#servicos`, `#como-funciona`, `#faq`)

## Ao mexer no site — checklist rápido

1. **Mudou copy?** É só editar `src/content/*.ts`. Não tocar em JSX.
2. **Mudou cor/fonte/spacing?** Vai em `globals.css` (`@theme`).
3. **Adicionou animação?** Incluir reset em `@media (prefers-reduced-motion: reduce)`.
4. **Adicionou seção?** Criar em `components/sections/`, copy em `src/content/`, importar em `app/page.tsx`, adicionar âncora se for navegável.
5. **Antes de commitar**: `npm run typecheck && npm run lint && npm run build`.

## Notas

- `README.md` tem trechos desatualizados (cita `audience.ts`, `techStack.ts`, `Container.tsx`, `PhoneMockup`, `DashboardMockup` — nada disso existe mais). Este `CLAUDE.md` reflete o estado real.
- Site é dark-only. Não há toggle de tema.
- Testes: só `vitest`, para a lógica pura de `src/lib/*.test.ts`. O resto se prova no navegador.
- Deploy alvo: Vercel (`vercel --prod`), mas qualquer host estático funciona.
