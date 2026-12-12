# Plano técnico — 002

1. `Turntable.tsx`: separar o card do player (`.turntable__player`) da mensagem de falha.
   O card fica num wrapper escondido visualmente; a mensagem de falha fica fora dele,
   visível (AC-01, AC-02, AC-03).
2. Remover o parágrafo `.credits` com o aviso do Spotify (AC-01). O texto `credits`
   do dicionário deixa de ser usado nesta seção; créditos seguem no rodapé (AC-05).
3. `Turntable.css`: escondido visualmente = `position: absolute`, 1 px, `overflow: hidden`,
   `clip-path`, `pointer-events: none`, sem `display: none` (que pode impedir o iframe
   de carregar). Aumentar a especificidade de `.tt-play__lens` para manter `display: grid`
   e `place-items: center` (AC-04).
4. Testes Playwright novos em `tests/e2e/turntable-layout.spec.ts`, ligados aos AC-01..04.
   Os testes da 001 continuam rodando sem alteração.

Sem dependência nova. Reversão: reverter o commit de implementação.

## Validação

- `npm run check`, `npm run build`, `npm run test:e2e`.
- Verificação visual no navegador (desktop e 390 px).
- Reprodução real no Spotify com o card escondido: manual, pendente para Thalita.
