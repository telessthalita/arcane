# SDD no Arcane

Este projeto passa a adotar desenvolvimento orientado por especificações a partir
desta mudança. O site anterior foi construído antes desse fluxo; sua documentação
retrospectiva não é evidência de que ele nasceu com SDD.

## Comece aqui (10 minutos)

1. Leia a [base existente](baseline.md): ela registra observações, não novas promessas.
2. Leia a [primeira especificação](../../specs/001-character-selection/spec.md).
   Antes de ver o código, imagine: “Jinx → Vi → Caitlyn rapidamente; quem deve aparecer?”.
3. Compare sua resposta com os critérios AC-01 a AC-08.
4. Leia o [plano](../../specs/001-character-selection/plan.md) e as
   [tarefas](../../specs/001-character-selection/tasks.md).
5. Confira as evidências na [validação](../../specs/001-character-selection/validation.md)
   e repita os passos manuais no navegador.

## O ciclo para cada próxima mudança

**Especificar → planejar → dividir em tarefas → implementar → validar.**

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

Não é necessário instalar Spec Kit, contratar uma API ou trocar a arquitetura.
Este é um fluxo leve inspirado em [Spec-Driven Development](https://github.com/github/spec-kit/blob/main/spec-driven.md),
sem alegar que o toolkit foi instalado.

## Como trabalhar com Claude ou outro assistente

> Leia AGENTS.md, docs/sdd/baseline.md e specs/NNN-nome/spec.md. Aponte ambiguidades
> que impeçam implementar os critérios. Prepare plan.md e tasks.md, mantendo o escopo.
> Implemente uma tarefa de cada vez e relacione os testes aos critérios AC.
> Se os requisitos precisarem mudar, atualize a especificação primeiro.
> Registre em validation.md os comandos, resultados e limitações; não marque como
> aprovado o que não foi verificado.

## Princípios do projeto

- Preservar o design de Beatriz Vieira e os créditos existentes.
- Manter Astro estático e React nas ilhas que precisam de interatividade.
- Preservar português, inglês e espanhol e os conteúdos existentes.
- Incluir teclado, movimento reduzido e comportamento no celular nos critérios relevantes.
- Evitar novas dependências de produção quando a solução cabe na estrutura existente.
- Publicação e merge são etapas distintas da implementação e da revisão.

## Primeiro exercício para Thalita

Depois de conferir a primeira entrega, escreva três critérios para uma próxima
melhoria do toca-discos: carregamento, falha do Spotify e recuperação. Ainda não
implemente. Use “Dado / Quando / Então” e compare com o comportamento atual.
