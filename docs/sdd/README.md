# SDD no Arcane

O Arcane é desenvolvido com **Spec-Driven Development proporcional**: cada mudança
recebe o processo que o seu risco pede. Comportamento é especificado e testado antes
de ser implementado; ajustes visuais simples não carregam burocracia.

Essa proporção não é arbitrária. Ela segue a própria arquitetura do site em Astro.

## Por que o processo combina com Astro

O Astro divide o site em duas naturezas de código, e cada uma tem um risco diferente:

| Parte do site | Como o Astro entrega | Onde está o risco | Nível de SDD típico |
| --- | --- | --- | --- |
| Seções estáticas (`*.astro`): mundos, história, episódios, CTA, rodapé | HTML pronto no build, **sem JavaScript** no navegador | Visual e texto. O build e a checagem de tipos pegam quase todo erro estrutural | 3, ou 2 quando há decisão |
| Ilhas React (`src/components/islands/`): hero, macaquinho, elenco, toca-discos | Hidratadas no navegador com `client:load` ou `client:visible` | Estado, eventos, tempo, integrações externas, teclado e foco | 1 |
| Conteúdo (`src/content/*.json` + schemas zod) | Validado no build | Um campo faltando quebra o build com mensagem clara | 2 ou 3; 1 se o schema mudar |
| Rotas de idioma (`/`, `/en/`, `/es/`) | Geradas estaticamente no build | Texto e links certos em cada idioma | 1 se mudar a lógica; 2 para textos |

Em outras palavras: **as ilhas são onde o site "pensa"**, então é ali que critérios de
aceitação e testes Playwright fazem diferença. Nas partes estáticas, o próprio Astro já
garante boa parte da correção no build.

O mesmo vale para o carregamento: `client:visible` só hidrata uma ilha quando ela
aparece na tela. Isso é comportamento (o Spotify só carrega perto da seção, por exemplo),
então entra nos critérios das specs de nível 1.

## Quanto SDD cada mudança precisa

Escolha o nível antes de começar e diga qual é no commit ou no PR.

| Nível | Quando usar | O que entregar | Testes |
| --- | --- | --- | --- |
| **1. Spec completa** | Muda **comportamento observável**: interação ou estado de uma ilha React ou script; integração externa (Spotify, APIs); erro, carregamento ou tempo limite; teclado, foco ou ARIA; rotas e lógica de idiomas; schemas de conteúdo. | `spec.md`, `plan.md`, `tasks.md`, `validation.md` em `specs/NNN-nome/`. Spec em commit antes do código. | Playwright ligado aos AC, rodado **antes** da correção (deve falhar) e depois (deve passar). |
| **2. Spec curta** | Visual ou texto **com uma decisão**: interpretar ou divergir do Figma, remover ou esconder um elemento, mudar o mesmo texto nos três idiomas. | Só `spec.md`, no formato curto do [modelo](template.md): problema, decisão, 1 a 3 AC e a evidência no próprio arquivo. | Opcional. Obrigatório se o defeito for **mensurável e puder voltar** (ex.: distância em px, contagem de elementos). |
| **3. Sem spec** | Reproduzir o Figma **sem decisão**, corrigir texto ou digitação, refatorar sem mudar comportamento, atualizar dependência ou build. | Commit que descreve o quê e por quê. | `npm run check` e `npm run build`. Se tocar arquivo de uma ilha, rodar `npm run test:e2e`. |

Regras de desempate:

- **Na dúvida entre dois níveis, use o mais alto.**
- **Se no meio do trabalho surgir mudança de comportamento, suba de nível:** pare,
  escreva a spec e só então continue.
- **Regressão vale para todos os níveis:** se a mudança toca um arquivo coberto por
  uma spec existente, os testes dessa spec precisam continuar passando.
- O nível 3 não dispensa honestidade: o commit diz o que foi e o que não foi verificado.

Exemplos deste projeto:

- [001 — Feedback quando o Spotify não carregar](../../specs/001-spotify-feedback/spec.md):
  nível 1. Erro de rede, tempo limite, controles bloqueados e mensagens nos três idiomas,
  tudo dentro da ilha do toca-discos.
- [002 — Seção do toca-discos igual ao layout](../../specs/002-turntable-layout/spec.md):
  nível 1. A mudança é visual, mas mexe na ilha que toca o áudio: esconder o player não
  podia quebrar a reprodução nem o aviso de falha da 001.
- Trocar uma cor ou espaçamento numa seção estática para bater com o Figma: nível 3.

## Comece aqui (10 minutos)

1. Leia a [arquitetura e o backlog técnico](baseline.md).
2. Leia a [especificação 001](../../specs/001-spotify-feedback/spec.md).
   Antes de ver o código, imagine: “Se o Spotify não responder, o que a pessoa deve ver?”.
3. Compare sua resposta com os critérios AC-01 a AC-07.
4. Leia o [plano](../../specs/001-spotify-feedback/plan.md) e as
   [tarefas](../../specs/001-spotify-feedback/tasks.md).
5. Confira as evidências na [validação](../../specs/001-spotify-feedback/validation.md)
   e repita os passos manuais no navegador.

## O ciclo de uma spec (níveis 1 e 2)

**Especificar → planejar → dividir em tarefas → implementar → validar.**
No nível 2 o plano e as tarefas cabem em poucas linhas dentro do próprio `spec.md`.

- Crie `specs/NNN-nome/` usando o [modelo](template.md).
- Escreva objetivo, escopo, comportamentos observáveis e critérios identificados.
- Resolva dúvidas de produto antes de implementar a parte afetada. Registre as decisões.
  Dentro de um escopo já autorizado, decisões técnicas rotineiras não exigem nova aprovação.
- Relacione cada tarefa e teste aos critérios da especificação.
- Registre a especificação em um commit antes da implementação.
- Se uma decisão mudar, atualize a especificação e o plano antes de mudar o código.
- Registre resultados reais, falhas e verificações pendentes. Documento criado não
  significa funcionalidade validada.
- Leve especificação, implementação e evidências para o mesmo PR.

É um fluxo leve inspirado em [Spec-Driven Development](https://github.com/github/spec-kit/blob/main/spec-driven.md).
Não usa o Spec Kit nem nenhuma ferramenta extra: só Markdown, Git e Playwright.

## Como trabalhar com Claude ou outro assistente

> Leia AGENTS.md, docs/sdd/baseline.md e specs/NNN-nome/spec.md. Diga em que nível a
> mudança se encaixa. Aponte ambiguidades que impeçam implementar os critérios.
> Prepare plan.md e tasks.md, mantendo o escopo. Implemente uma tarefa de cada vez e
> relacione os testes aos critérios AC. Se os requisitos precisarem mudar, atualize a
> especificação primeiro. Registre em validation.md os comandos, resultados e
> limitações; não marque como aprovado o que não foi verificado.

## Princípios do projeto

- Preservar o design de Beatriz Vieira e os créditos existentes.
- Manter Astro estático e React só nas ilhas que precisam de interatividade.
- Preservar português, inglês e espanhol e os conteúdos existentes.
- Incluir teclado, movimento reduzido e comportamento no celular nos critérios relevantes.
- Evitar novas dependências de produção quando a solução cabe na estrutura existente.
- Publicação e merge são etapas distintas da implementação e da revisão.

## Rodar os testes no Windows

`npm ci` apaga `node_modules` antes de instalar e falha com erro de permissão se o
servidor de desenvolvimento (ou o OneDrive) estiver usando algum arquivo. Pare o
`astro dev` antes, ou use `npm install` quando só faltar alguma dependência.
Os testes sobem o próprio servidor de preview na porta 4322 a partir do build atual:
rode `npm run build` antes de `npm run test:e2e`.

## Exercício

Leia AC-01 a AC-03 da 001 antes do plano técnico. Imagine a página sem conexão com o
Spotify: que mensagem você esperaria e o que faria depois? Compare com a
especificação. Ao testar, confira se a alternativa de abrir a faixa ajuda.
