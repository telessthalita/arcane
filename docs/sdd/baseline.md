# Base existente — 12/12/2026

Referência: commit `8e24cdacc67ce13d22500d9e9fa4c012025cfb46`.
Este inventário foi obtido por leitura do código. Não representa uma auditoria
completa de acessibilidade, desempenho ou fidelidade ao Figma.

## Produto e autoria

Site conceitual de fã de Arcane, de portfólio, sem fins comerciais ou vínculo
com Riot Games, Fortiche ou Netflix. Layout: Beatriz Vieira (Bia).
Desenvolvimento: Thalita Teles, com IA no processo.
O arquivo original do Figma não foi revisado nesta adoção de SDD.

## Arquitetura observada

| Área | Comportamento / fonte |
| --- | --- |
| Rotas | `/`, `/en/`, `/es/`; `src/pages/`, `src/i18n/ui.ts` |
| Renderização | `Home.astro` compõe seções estáticas e quatro ilhas React |
| Hidratação | Hero usa `client:load`; MonkeyScene, Cast e Turntable usam `client:visible` |
| Conteúdo | JSON validado com schemas; `src/content.config.ts` e `src/lib/content.ts` |
| Visual | Tokens e temas em `src/styles/tokens.css`; imagens geradas no build |
| Hero | Sete personagens, tema e conteúdo dinâmicos, setas e links `#personagem-<id>` |
| Elenco | Abas, setas, Home/End e seleção em `?elenco=<id>`; `Cast.tsx` |
| Macaquinho | Início por botão, áudio sintetizado, controle de som e canvas da onda; `MonkeyScene.tsx` |
| Música | Dois lados do disco, player Spotify e painel Noxus; `Turntable.tsx` |
| Movimento | GSAP e CSS; há tratamentos de movimento reduzido, sem garantia de cobertura total |
| Hospedagem | Configuração estática para Render; sem backend próprio |

## Problemas e limites observados

- No Hero, `busy.current` descarta seleções durante a transição, enquanto o
  manipulador de teclado pode mover o foco. Esse ponto fica no backlog.
- O efeito de hash depende de `select`, que muda com o índice; o hash antigo pode
  reaplicar uma escolha após uma interação manual.
- Os temporizadores da troca de personagem não têm limpeza ao desmontar o Hero.
- O carregador do Spotify trata erro do script, mas não define timeout de carregamento.
  Essa melhoria foi escolhida por Thalita para o primeiro ciclo.
- O projeto original não trazia suíte de testes automatizados.

Não transformar esses pontos em requisitos retroativos. Mudanças entram em
especificações próprias, com escopo e evidências de validação.
