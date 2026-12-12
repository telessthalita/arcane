# Arquitetura e backlog técnico

Referência de como o site está organizado hoje e de pontos técnicos conhecidos que
ainda não viraram especificação. Não é uma auditoria completa de acessibilidade,
desempenho ou fidelidade ao Figma.

## Produto e autoria

Site conceitual de fã de Arcane, de portfólio, sem fins comerciais ou vínculo
com Riot Games, Fortiche ou Netflix. Layout: Beatriz Vieira (Bia).
Desenvolvimento: Thalita Teles, com um agente de IA (Claude Code) conectado ao Figma via MCP.
O Figma é a referência visual; as especificações em `specs/` são a referência de comportamento.

## Arquitetura

O site é feito em **Astro com ilhas de React**. O que é estático vira HTML no build;
o que precisa de estado é uma ilha hidratada no navegador. Essa separação também
define quanto processo cada mudança pede (veja o [guia de SDD](README.md)).

| Área | Comportamento / fonte |
| --- | --- |
| Rotas | `/`, `/en/`, `/es/` geradas no build; `src/pages/`, `src/i18n/ui.ts` |
| Renderização | `Home.astro` compõe seções estáticas e quatro ilhas React |
| Hidratação | Hero usa `client:load`; MonkeyScene, Cast e Turntable usam `client:visible` |
| Conteúdo | JSON validado com schemas zod; `src/content.config.ts` e `src/lib/content.ts` |
| Visual | Tokens e temas em `src/styles/tokens.css`; imagens otimizadas no build (`astro:assets`) |
| Hero | Sete personagens, tema e conteúdo dinâmicos, setas e links `#personagem-<id>` |
| Elenco | Abas, setas, Home/End e seleção em `?elenco=<id>`; `Cast.tsx` |
| Macaquinho | Início por botão, áudio sintetizado, controle de som e canvas da onda; `MonkeyScene.tsx` |
| Música | Dois lados do disco, player Spotify (escondido, specs 001 e 002) e painel Noxus; `Turntable.tsx` |
| Movimento | GSAP e CSS, com tratamento de movimento reduzido; cobertura total não verificada |
| Testes | Playwright em `tests/e2e/`, um arquivo por especificação |
| Hospedagem | Site estático no Render; sem backend próprio |

## Backlog técnico

Pontos conhecidos, ainda sem especificação. Cada um entra como spec própria, com
nível, escopo e evidências, quando for priorizado.

- No Hero, `busy.current` descarta seleções durante a transição, enquanto o
  manipulador de teclado pode mover o foco.
- O efeito de hash depende de `select`, que muda com o índice; o hash antigo pode
  reaplicar uma escolha após uma interação manual.
- Os temporizadores da troca de personagem não têm limpeza ao desmontar o Hero.
- Testes automatizados cobrem as áreas das especificações 001 e 002. Hero, elenco e
  macaquinho ainda não têm testes.

Resolvidos por especificação:

- Carregamento do Spotify sem tempo limite: [001](../../specs/001-spotify-feedback/spec.md).
- Faixa do Spotify fora do layout e ícone do botão descentralizado:
  [002](../../specs/002-turntable-layout/spec.md).
