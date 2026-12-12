# Arcane · site de fã

Landing page de fã de Arcane feita a partir do Figma "sem nome" (frame `Screen/Home/Desktop`).
Projeto de portfólio, sem fins comerciais e sem vínculo com Riot Games, Fortiche ou Netflix.

## Evolução com SDD

A partir desta etapa, novas mudanças seguem um fluxo de especificação, plano,
tarefas e validação. O site existente foi documentado como base de migração;
isso não significa que tenha sido originalmente desenvolvido com SDD.

Comece pelo [guia prático](docs/sdd/README.md) e pela
[primeira especificação: falha no Spotify](specs/001-spotify-feedback/spec.md).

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

Os cenários de `tests/e2e/spotify-feedback.spec.ts` referenciam os critérios
da [especificação 001](specs/001-spotify-feedback/spec.md).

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
