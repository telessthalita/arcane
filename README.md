# Arcane · site de fã

Landing page de fã de Arcane construída a partir do layout de Beatriz Vieira (Bia) no Figma,
com desenvolvimento assistido por agentes de IA conectados ao Figma via MCP.
Projeto de portfólio, sem fins comerciais e sem vínculo com Riot Games, Fortiche ou Netflix.

**🌐 Site publicado: [arcane-q9qb.onrender.com](https://arcane-q9qb.onrender.com)**
(também em [inglês](https://arcane-q9qb.onrender.com/en/) e [espanhol](https://arcane-q9qb.onrender.com/es/))

## Do Figma ao código: agentes de IA e MCP

O layout da Bia no Figma é a fonte da verdade do projeto. O código não foi “redesenhado”
a olho: um agente de IA (Claude Code) lê o arquivo do Figma diretamente pelo
**MCP oficial do Figma** (Model Context Protocol), um protocolo que dá ao agente acesso
estruturado a ferramentas externas.

O que vem do Figma, e como:

| No Figma | No código | Como o agente leu |
| --- | --- | --- |
| Variáveis de cor, espaçamento, raio e tipografia, com modos por personagem | `src/styles/tokens.css` e os temas `data-theme` | Definições de variáveis do arquivo |
| Frames e componentes de cada seção | Componentes `.astro` e ilhas React | Contexto de design de cada nó (estrutura, posições, estilos) |
| Variantes do protótipo (Smart Animate): os 39 passos do macaquinho, os estados do toca-discos, a fumaça do hero, os 13 quadros do grafite | Animações com GSAP e CSS | Metadados e capturas de cada variante, com tempos e posições medidos |
| Descrições dos componentes (estados, acessibilidade, comportamento esperado) | Critérios de comportamento, como o seletor de idioma e o botão do toca-discos | Texto das descrições dos componentes |
| Imagens e vetores do arquivo | `src/assets/` (otimizadas no build) e `public/img/` | Download dos assets originais |

Quando o Figma muda, o agente compara o arquivo novo com o que já foi codado
(tamanhos, variantes, componentes) e ajusta só o que mudou.

### O papel de cada um

- **Bia (design):** layout, componentes, protótipo e descrições no Figma.
- **Thalita (desenvolvimento):** arquitetura (Astro com ilhas), escopo, decisões de produto,
  revisão e validação final.
- **Agente de IA:** implementação guiada pelo Figma e pelas especificações, testes e
  verificação no navegador.

O agente segue regras escritas no repositório: [`AGENTS.md`](AGENTS.md) e o
[guia de SDD](docs/sdd/README.md). As especificações dizem **o que** fazer e **como provar**;
o Figma diz **como deve parecer**. Nenhuma mudança de comportamento é considerada pronta
sem os testes de aceitação passando.

## Como o projeto é desenvolvido

O Arcane usa **Spec-Driven Development proporcional**, apoiado na arquitetura do Astro:

- **Seções estáticas** (`.astro`) viram HTML no build, sem JavaScript. Ajustes ali são
  de risco baixo e seguem com um commit descritivo, ou uma spec curta quando há decisão.
- **Ilhas React** (hero, macaquinho, elenco, toca-discos) concentram estado, eventos e
  integrações. Mudanças de comportamento nelas têm especificação completa, critérios de
  aceitação e testes Playwright que falham antes da correção e passam depois.

Comece pelo [guia de SDD](docs/sdd/README.md), pela
[arquitetura e backlog técnico](docs/sdd/baseline.md) e pela
[especificação 001: falha no Spotify](specs/001-spotify-feedback/spec.md).

## Rodar

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # gera a pasta dist/
npx astro check  # checagem de tipos
```

## Validar uma mudança

```sh
npm ci
npx playwright install chromium   # necessário na primeira execução dos testes
npm run check
npm run build
npm run test:e2e
```

Os testes iniciam e encerram um servidor de preview na porta 4322 e verificam o
build atual. Execute novamente o build após alterar o código. Em Linux, se faltarem
bibliotecas do navegador, use `npx playwright install --with-deps chromium`.
Para usar um Chromium já instalado, configure a variável opcional
`PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` com o caminho do executável.

No Windows, pare o `astro dev` antes do `npm ci` (ele apaga `node_modules` e falha se
algum arquivo estiver em uso) ou use `npm install` quando só faltar alguma dependência.

Cada arquivo em `tests/e2e/` corresponde a uma especificação e cita os critérios que
verifica: `spotify-feedback.spec.ts` → [001](specs/001-spotify-feedback/spec.md),
`turntable-layout.spec.ts` → [002](specs/002-turntable-layout/spec.md).

## Arquitetura

**Astro com ilhas de React.** A página é quase toda estática: hero, mundos, história, episódios,
CTA e rodapé viram HTML puro no build, sem mandar JavaScript. Só as partes que mexem de verdade
são componentes React hidratados no navegador:

| Ilha | Arquivo | Quando carrega |
| --- | --- | --- |
| Hero com seleção de personagem | `src/components/islands/Hero.tsx` | `client:load` (logo de cara) |
| Macaquinho da Jinx | `src/components/islands/MonkeyScene.tsx` | `client:visible` (quando aparece na tela) |
| Elenco (abas) | `src/components/islands/Cast.tsx` | `client:visible` |
| Toca-discos + Spotify | `src/components/islands/Turntable.tsx` | `client:visible` |

O veneno do Silco é uma cena animada só com CSS (`SilcoPoison.astro`): não precisa de React.

### Conteúdo

Os textos ficam em `src/content/*.json` e são validados com zod em `src/content.config.ts`.
Se um campo faltar, o build quebra com uma mensagem dizendo qual. Use os helpers de
`src/lib/content.ts` para ler na ordem certa (o loader ordena por id).

### Design tokens

`src/styles/tokens.css` tem as variáveis do Figma (cores, espaçamentos, raios, fontes) e os temas
de personagem (`data-theme="jinx"`, `"vi"`...). Trocar o `data-theme` de um elemento troca o
accent de tudo dentro dele: é assim que o hero muda de cor a cada personagem.

### Imagens

Os PNGs originais ficam em `src/assets/`. O Astro gera WebP em vários tamanhos no build
(`src/lib/images.ts`). SVGs pequenos ficam em `public/img/`.

### Cenas com "palco"

O macaquinho, o toca-discos e o veneno foram desenhados num palco de tamanho fixo
(1440×720 ou 1600×820). Em vez de converter tudo para %, o código mantém as coordenadas do Figma
e escala o palco inteiro (`useStageScale.ts`). No celular, títulos e botões saem de cima do palco
para continuarem legíveis.

### Som do macaquinho

Nenhum arquivo de áudio: os pratos, os passos e o estouro são sintetizados com Web Audio
(`src/lib/synth.ts`). A linha neon do chão é a forma de onda real do som, desenhada num canvas.

### Toca-discos e Spotify

As músicas tocam pelo player oficial do Spotify (iFrame API, `src/lib/spotify.ts`), sem hospedar
áudio. Para escolher as faixas, edite `src/content/tracks.json`:

```json
{ "id": "lado-a", "side": "A", "title": "Nome da música", "artist": "Artista", "spotifyUri": "spotify:track:ID_DE_22_CARACTERES" }
```

O ID está no link da música no Spotify (`open.spotify.com/track/ID`). Sem login no Spotify,
quem visita ouve uma prévia de 30 segundos. Enquanto `spotifyUri` estiver vazio, o disco gira
só no visual.

### Movimento

`src/scripts/motion.ts` cuida das animações de scroll com GSAP (`data-reveal` e `data-parallax`).
Tudo respeita `prefers-reduced-motion`.

## Deploy (Render)

O `render.yaml` já descreve um Static Site gratuito. No Render: **New → Blueprint** e escolher o
repositório. Build: `npm ci && npm run build`, pasta publicada: `dist`.
