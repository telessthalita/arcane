# Validação — 002

Executado em 12/12/2026, Windows 11, Node 24.11.1, Playwright com Chromium Headless
Shell 160. Especificação registrada antes do código.

## Comandos

```sh
npm run check
npm run build
npx playwright test
```

## Antes da correção (teste reproduzindo o problema)

`npx playwright test tests/e2e/turntable-layout.spec.ts` contra o build anterior:
**5 falharam**.

- AC-01 (pt/en/es): o aviso `.credits` existia na seção (esperado 0, recebido 1).
- AC-02: o wrapper `.turntable__player` ainda não existia.
- AC-04: o ícone de play estava **17,6 px** fora do centro vertical da lente
  (o “ícone em cunha” do print de Thalita).

## Depois da correção

- `npm run check`: 35 arquivos, **0 erros, 0 warnings, 0 hints**.
- `npm run build`: **3 páginas geradas** (`/`, `/en/`, `/es/`).
- `npx playwright test`: **14 passaram** (9 da especificação 001 + 5 da 002).

| Critério | Evidência | Resultado |
| --- | --- | --- |
| AC-01 | Sem `.credits` e player com no máximo 1×1 px, em pt/en/es | Passou |
| AC-02 | `iframe` do player presente; play/pause pelo botão de latão | Passou (API simulada) |
| AC-03 | Testes da 001 de falha, link, Tab e 390 px seguem passando | Passou |
| AC-04 | Ícone a ≤ 3 px do centro da lente, play e pause, lados A e B | Passou |
| AC-05 | Créditos só no rodapé: nenhum crédito de faixa na seção | Revisado no código |

Navegador (preview local, 1440 px): aviso ausente, player 1×1 px com `iframe`,
ícone a 1,8 px (deslocamento óptico intencional do triângulo) e 0 px do centro.
A seção termina em “Ver disco lado B”, seguida da seção “Assista a Arcane”.

## Limites e pendências

- Os testes simulam a API do Spotify. Não comprovam áudio real com o player escondido.
  Risco registrado na especificação: algum navegador pode exigir clique dentro do frame.
- Não foi possível abrir o arquivo do Figma nesta sessão (acesso negado); a
  referência foi o pedido e o print de Thalita.
- Pendente para Thalita (T7): conferir o botão e tocar uma faixa de verdade.
