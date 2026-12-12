# Validação — 001

Executado em 12/12/2026. Especificação registrada previamente no commit
`316cd06d90d04e63b5fbfc14b705bdc9be166b35`.
Base anterior: `8e24cdacc67ce13d22500d9e9fa4c012025cfb46`.

## Ambiente e comandos

Node 24.24.0, npm 11.21.3, Playwright 1.66.0, Chromium 158.0.8127.0, Linux.
O download padrão do Chromium foi bloqueado por HTTP 403; foi utilizado um binário
temporário fornecido por `@sparticuz/chromium@158.0.1`, instalado fora do projeto.
Isso não adicionou dependência de produção nem ao lockfile do Arcane.

```sh
npm run check
npm run build
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/tmp/chromium npm run test:e2e
```

Em uma máquina com o Chromium padrão instalado pelo Playwright, basta
`npm run test:e2e` após o build. O caminho `/tmp/chromium` é específico do ambiente
usado para esta execução, não uma exigência do projeto.

## Antes e depois

Os dois testes de regressão foram executados contra o build da base anterior:

- AC-01/03: esperava botão desabilitado após erro, recebeu habilitado.
- AC-02: após 10 segundos sem resposta, a mensagem de status não existia.
- Resultado: **2 falharam**, confirmando os problemas observados.

Após a implementação e um novo build:

- `npm run check`: 34 arquivos, **0 erros, 0 warnings, 0 hints**.
- `npm run build`: **3 páginas geradas** (`/`, `/en/`, `/es/`).
- `npm run test:e2e`: **9 testes passaram**, 6,4 segundos.

| Critério | Evidência | Resultado |
| --- | --- | --- |
| AC-01, AC-03 | Script abortado, mensagem amigável, dois controles desabilitados, disco parado | Passou |
| AC-02 | API silenciosa: sem erro em 9.999 ms; erro em 10.000 ms | Passou |
| AC-02, AC-07 | Controller sem ready e ready tardio após timeout | Passou |
| AC-04, AC-06 | Link das faixas A/B, target/rel e foco por Tab | Passou |
| AC-05 | API simulada pronta: play/pause, timeout cancelado | Passou |
| AC-06 | Mensagem e link em português, inglês e espanhol (3 testes) | Passou |
| AC-06 | Mensagem e link visíveis, contidos em viewport de 390 px | Passou |
| AC-05 (lado sem URI) | Inspeção do ramo visual, preservado para `!sideHasMusic` | Revisado no código; sem teste E2E desse dado |
| AC-07 (unmount/controller tardio) | Inspeção de cleanup, flags e chamada destroy | Revisado no código; unmount não exercitado em E2E |

## Limites

Os testes simulam a API Spotify; não comprovam áudio, conta, disponibilidade de
faixas ou integração real. A suíte usa Chromium, não Safari/Firefox nem dispositivo
físico. A verificação de `role=status` não substitui teste com leitor de tela.
Fidelidade visual ao Figma e revisão de Thalita permanecem pendentes.

## Roteiro manual para Thalita

1. No DevTools, bloqueie `https://open.spotify.com/embed/iframe-api/v1`, recarregue
   e role até o toca-discos. Confira mensagem e controles de reprodução bloqueados.
2. Use Tab até “Abrir no Spotify”; confira se o link aponta para a faixa do lado A.
3. Troque para B e confira o novo link. O disco deve continuar parado.
4. Desbloqueie a URL e recarregue; confira a reprodução normal, se o serviço estiver disponível.
5. Repita em inglês/espanhol e no celular, avaliando clareza e layout.

Revisão visual humana, leitor de tela e reprodução no Spotify real: pendentes.
