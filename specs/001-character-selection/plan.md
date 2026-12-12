# Plano técnico — 001

## Implementação

1. Em `Hero.tsx`, separar índice selecionado (ARIA/teclado) de índice exibido
   (conteúdo/tema). Manter a seleção atual em ref para eventos rápidos (AC-01–03, 08).
2. Guardar os dois timers em refs. Antes de nova seleção, cancelar os anteriores;
   em movimento reduzido, atualizar imediatamente. Limpar no unmount (AC-05–06).
3. Tornar a função de seleção estável: o efeito de hash depende da lista e da
   função estável, não do índice selecionado. Validar o hash inteiro (AC-04).
4. Usar o índice solicitado como base das setas e como alvo do foco. A atualização
   visual pode esperar a cobertura; a seleção e o foco não esperam (AC-02–03).

Sem nova biblioteca de produção ou alteração de CSS. A alternativa de bloquear
todos os controles durante a animação foi descartada por descartar a intenção
do usuário. Uma fila também faria o usuário esperar por seleções intermediárias.

## Verificação

- Adicionar Playwright como dependência de desenvolvimento e usar testes de
  comportamento em Chromium, com relógio controlado para as transições.
- Reproduzir primeiro a perda de seleção rápida e o problema com hash.
- Cobrir AC-01 a AC-08 nas interações aplicáveis: cliques, setas, ativação,
  hash válido/inválido, movimento reduzido, três idiomas e viewport móvel.
- Verificar limpeza dos timers por inspeção do efeito de desmontagem; um teste
  E2E de navegação não prova por si só a ausência de timers após unmount.
- Executar `npm run check`, `npm run build` e `npm run test:e2e`.
- Registrar evidências e distinguir testes automatizados, inspeção e revisão
  humana de aparência/leitor de tela, que pode permanecer pendente.

## Riscos e reversão

- Seleção e conteúdo têm estados distintos durante a cobertura: `aria-busy`
  sinaliza esse intervalo, com critério explícito na especificação.
- Testes usam assets locais e bloqueiam integrações externas desnecessárias.
- Se houver regressão, reverter o commit de implementação; a estrutura SDD e a
  especificação continuam úteis para uma nova tentativa. Não mudar hospedagem.
