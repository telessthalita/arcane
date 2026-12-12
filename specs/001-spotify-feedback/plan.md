# Plano técnico — 001

1. Em `Turntable.tsx`, iniciar um watchdog de 10 segundos junto à tentativa de
   carregar o Spotify no IntersectionObserver (AC-01–02).
2. Cancelar o watchdog no `ready`, erro ou desmontagem. Usar flags locais de
   cancelamento/falha para ignorar callbacks atrasados e destruir controllers
   que chegam depois do cancelamento (AC-05, AC-07).
3. Derivar o bloqueio de reprodução da prontidão e do erro para os dois botões;
   manter modo visual apenas para lados sem URI (AC-03, AC-05).
4. Acrescentar mensagem e link traduzidos ao dicionário pt/en/es, com `role=status`.
   Derivar URL da URI da faixa validada; preservar créditos e troca de lado (AC-04, AC-06).

Sem dependência nova de produção. Playwright é somente de desenvolvimento.
A API loader compartilhada permanece intacta: o watchdog pertence à tentativa
visual do toca-discos e cobre tanto API quanto prontidão do controller.

## Validação

- Testes Playwright bloqueiam/mocam Spotify para falhas e sucesso determinísticos.
- Reproduzir antes da correção a falta de timeout e o desbloqueio após erro.
- Testar script indisponível, API silenciosa, controller sem ready, ready normal,
  ready tardio, troca de lado, três idiomas e viewport móvel.
- Relacionar cada cenário aos IDs AC; usar inspeção para limpeza ao desmontar.
- Rodar `npm run check`, `npm run build`, `npm run test:e2e`.
- Reprodução real no Spotify e revisão visual humana ficam explicitamente separadas
  dos testes com API simulada. O ambiente de teste não garante acesso ao serviço real.

## Risco e reversão

Uma conexão que ultrapasse 10 segundos recebe fallback até recarregar. O botão
continua bloqueado mesmo se o carregamento terminar depois, evitando estado ambíguo.
Reverter o commit de implementação restaura o comportamento anterior, mantendo
as especificações para uma nova tentativa. Não alterar deploy ou hospedagem.
