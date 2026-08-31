# A serviço do museu

Diretrizes de experiência para a instituição museo-educativa — uma pesquisa de
Design de Serviços e Design da Informação aplicada à Museologia, publicada como
site em vez de PDF.

**→ [servico-museu.vercel.app](https://servico-museu.vercel.app)**

[![O resumo da pesquisa](https://servico-museu.vercel.app/opengraph-image-12o0cb)](https://servico-museu.vercel.app)

## Sobre

O Brasil tem 4.105 museus. Belo Horizonte tem 223 — e quase metade das pessoas
ouvidas pela pesquisa do Instituto Oi Futuro com a Consumoteca (2019) diz não
frequentar museu nenhum. A porta está aberta e a sala está vazia.

Essa pesquisa começa daí. Documentos como o Plano Museológico e a PNEM dizem
ao museu **o que** fazer, mas deixam o time na mão no **como** fazer e no
**como medir**. O trabalho procura preencher esse espaço: ferramentas
acionáveis e medidores confiáveis para a jornada de visitação, começando pela
função educativa dos museus de Belo Horizonte.

Pesquisa de **Letícia França** e **Nicoly Dandara**, sob orientação de
**Simone Souza**, na Universidade do Estado de Minas Gerais (UEMG).

Este site é o resumo. A versão acadêmica completa está em
[`/academic.pdf`](https://servico-museu.vercel.app/academic.pdf).

## Sobre o site

O site é parte do argumento, não só o meio dele: é a mesma pesquisa em um
formato que dá vontade de ler até o fim. Daí vêm as decisões que parecem
enfeite e não são —

- **notas laterais** que ficam ao lado do parágrafo em vez de no rodapé;
- **glossário embutido**, para que nenhum termo da museologia exija uma aba nova;
- **figuras compartilháveis**, para que passar uma adiante passe a pesquisa
  inteira com aquela figura no cartão do link
  ([exemplo](https://servico-museu.vercel.app/?figura=panorama));
- **busca de instituições**, para que um museu descubra em um campo de texto se
  está no escopo do estudo;
- **tema claro e escuro**, resolvido antes da primeira pintura.

## Como rodar

```bash
npm install
npm run dev     # http://localhost:3000
```

```bash
npm run build   # build de produção
npm run lint    # eslint + oxlint
```

Uma variável de ambiente, opcional em todo lugar:

```bash
NEXT_PUBLIC_SITE_URL=https://servico-museu.vercel.app
```

É a partir dela que se resolvem as URLs absolutas — o link que o botão de
compartilhar copia, os cartões de pré-visualização, o `sitemap.xml` e o
`robots.txt`. Sem ela tudo cai no endereço de produção, e é isso que se quer:
todo link absoluto do site é para outra pessoa abrir, e ninguém alcança um
`localhost`. Defina-a apenas num preview que precise se anunciar como ele
mesmo.

## Onde as coisas estão

| Caminho | O que é |
| --- | --- |
| `content/copy.json` | **Todo texto do site**, por namespace. É aqui que se edita a redação. |
| `src/content/index.mdx` | O resumo em si — MDX, com os componentes do site no meio da prosa. |
| `src/content/glossary.json` | Os verbetes que o `<GlossaryTerm>` abre. |
| `src/content/institutions.ts` | Os museus de BH que a busca encontra. |
| `src/components/` | Os componentes, inclusive as duas figuras desenháveis. |
| `src/app/figuras/[slug]/` | A página de cada figura e o cartão de compartilhamento dela. |
| `tools/render-mark.py` | Gera todos os ícones a partir de um mestre só. |

O site é **pt-BR apenas** — não há negociação de idioma, e por isso `copy.json`
é um arquivo comum e a leitura é síncrona (`src/lib/copy.tsx`).

## Feito com

[Next.js 16](https://nextjs.org) (App Router, Turbopack) · React 19 ·
[Tailwind CSS 4](https://tailwindcss.com) · [MDX](https://mdxjs.com) ·
[Motion](https://motion.dev) · [Paper Shaders](https://github.com/paper-design/shaders) ·
[Vercel](https://vercel.com)

## Direitos

Duas coisas diferentes moram neste repositório, e elas não têm a mesma licença.

**O código é [MIT](LICENSE).** Os componentes, o layout, as ferramentas —
pegue, use, modifique, publique. É para isso que está aberto.

**O conteúdo da pesquisa não é.** O texto em `src/content/` e `content/`, as
figuras, o PDF acadêmico e os retratos em `public/contributors/` são das autoras
e das pessoas retratadas: todos os direitos reservados. Citar com atribuição,
sempre; republicar, só perguntando antes.

Defendida em 2 de julho de 2026, na UEMG.
