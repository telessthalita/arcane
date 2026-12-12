# 002 — Seção do toca-discos igual ao layout

Estado: implementado; testes automatizados aprovados, revisão humana pendente. Especificado em 12/12/2026, antes de alterar o código.
Pedido de Thalita: “só tira a faixa que fala do Spotify e ajusta o player do toca-discos”,
com print do botão “Tocar lado A”.

## Problema e objetivo

1. Abaixo do toca-discos aparece uma faixa que não existe no layout da Bia: o card do
   player do Spotify e o aviso “As músicas tocam pelo player oficial do Spotify…”.
2. No botão redondo “Tocar lado A”, o ícone de play aparece encostado no topo da lente e
   cortado pelo brilho, parecendo uma cunha preta em vez de um triângulo centralizado.

Objetivo: a seção termina no toca-discos (e no painel de Noxus, no lado B), como no
layout, e o botão de latão mostra o ícone centralizado na lente.

## Escopo

Inclui: esconder o card do Spotify e remover o aviso em texto da seção; centralizar o
ícone (play e pause) na lente do botão; manter o player funcionando por baixo.

Preserva: tudo da especificação 001 (mensagem de falha, link “Abrir no Spotify”,
controles bloqueados, prazo de 10 s), lados A/B, painel de Noxus, créditos musicais
no rodapé, textos em pt/en/es e o carregamento sob demanda.

Fora do escopo: mudar o visual do botão além do alinhamento do ícone, trocar de player,
reconexão automática, revisão do restante da página.

## Critérios de aceitação

- **AC-01 — Sem faixa do Spotify:** com o player funcionando, não há card do Spotify
  visível nem o texto de aviso abaixo do toca-discos, em pt/en/es.
- **AC-02 — Player continua por baixo:** o elemento do player continua no documento,
  recebe o controller da API e responde a play/pause pelo botão de latão e pelo disco.
- **AC-03 — Falha continua visível:** quando o Spotify falha (especificação 001), a
  mensagem com `role="status"` e o link “Abrir no Spotify” aparecem abaixo do toca-discos,
  visíveis e alcançáveis por Tab, também em 390 px.
- **AC-04 — Ícone centralizado:** nos estados parado (play) e tocando (pause), o centro
  do ícone fica a no máximo 3 px do centro da lente, nos lados A e B.
- **AC-05 — Créditos:** os créditos da faixa (lado, música, artista, álbum) aparecem
  somente no rodapé, como já acontece.

## Decisões

- 12/12/2026, Thalita: créditos da música ficam somente no rodapé.
- O card do Spotify fica escondido visualmente (fora da tela, sem interação), não
  removido, porque o áudio é tocado por ele.
- Causa do ícone: a regra `.tt-play > span` define `display: block` e vence o
  `display: grid` da lente. A correção aumenta a especificidade da lente.

## Riscos

- Com o player escondido, alguns navegadores podem exigir clique dentro do próprio
  frame do Spotify para iniciar o áudio. Antes, a pessoa podia clicar no card visível.
  Isso não é coberto pelos testes com API simulada e fica para verificação manual.

## Histórico

- 12/12/2026: criada a partir do print enviado por Thalita. O arquivo do Figma não
  pôde ser aberto nesta sessão (acesso negado); o critério segue o pedido e o print.
