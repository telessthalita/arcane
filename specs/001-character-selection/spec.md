# 001 — Seleção consistente de personagens

Estado: especificado em 12/12/2026, antes de alterar o componente.
Primeiro ciclo de adoção de SDD; mudança proposta dentro da adaptação autorizada.

## Problema e objetivo

Quem explora os personagens pode fazer escolhas rápidas ou usar o teclado durante
a animação. Hoje algumas escolhas são descartadas e o foco pode apontar para outro
personagem. Queremos que a última intenção seja respeitada, sem redesenhar o Hero.

## Escopo

Inclui seleção por clique/toque, setas, links de personagem, movimento reduzido,
estado acessível e limpeza das transições. Preserva as sete opções, textos,
temas, imagens, idiomas e a arquitetura de ilhas.

Não inclui persistência de preferência, alteração automática da URL por clique,
novos personagens, Spotify, refatoração do elenco ou redesenho do layout.

## Critérios de aceitação

- **AC-01 — Início:** sem hash válido, o primeiro personagem da lista ordenada
  aparece. Exatamente uma opção tem `aria-checked=true` e `tabIndex=0`.
- **AC-02 — Última escolha:** ao clicar em Vi e depois Caitlyn antes do fim da
  transição, a opção marcada muda imediatamente para Caitlyn. Ao terminar a
  transição, nome, descrição, retrato e tema correspondem a Caitlyn.
- **AC-03 — Teclado:** setas direita/baixo avançam; esquerda/cima voltam;
  a navegação é circular. Foco e opção marcada acompanham cada seta imediatamente,
  inclusive com repetição rápida. Enter/Espaço mantêm a ativação nativa do botão.
- **AC-04 — Hash:** um `#personagem-<id>` válido é aplicado ao abrir a página ou
  mudar o hash; um valor inválido é ignorado. Escolher outro personagem manualmente
  depois disso não reaplica o hash antigo e não modifica a URL.
- **AC-05 — Movimento reduzido:** quando a preferência estiver ativa no momento
  da seleção, conteúdo e seleção mudam imediatamente, sem fases de transição.
- **AC-06 — Transição e limpeza:** manter cobertura de 550 ms e revelação de
  950 ms para uma escolha isolada. Uma nova escolha substitui a anterior, cancelando
  seus timers. Escolher a mesma opção novamente não reinicia a transição.
  Ao desmontar o componente, cancelar timers pendentes.
- **AC-07 — Regressões:** as mesmas regras funcionam em `/`, `/en/` e `/es/`;
  em viewport móvel de 390 px os sete controles continuam disponíveis, sem
  rolagem horizontal da página causada pelo Hero.
- **AC-08 — Sinalização:** durante a transição, o grupo indica `aria-busy=true`;
  ao concluir, retorna a `false`. Somente a opção selecionada participa da
  sequência de Tab. Conteúdo e tema anteriores podem permanecer sob a cobertura
  até a troca visual; a opção marcada representa a escolha solicitada.

## Decisões

- Política: última escolha vence, sem fila. Isso evita obrigar a pessoa a esperar
  por personagens intermediários que já deixou de querer ver.
- Separar escolha solicitada de personagem visível durante a cobertura.
- O foco só é movido pelo teclado, nunca por timers ou atualização de hash.
- Preservar o layout da Bia e os tempos da animação existente.
- Lista vazia não é um novo cenário de produto: o conteúdo validado continua
  fornecendo a lista fixa de personagens.

## Histórico

- 12/12/2026: especificação inicial criada a partir de uma falha observada no código.
  Implementação e evidências serão registradas em arquivos próprios.
