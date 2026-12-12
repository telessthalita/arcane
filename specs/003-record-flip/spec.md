# 003 — Virar o disco com giro 3D

Nível 2 (spec curta). Estado: implementado. Especificado em 12/12/2026, antes de alterar o código.
Pedido de Thalita: “tem como melhorar a animação da troca do cd? ficar mais suave”.

## Problema

Ao virar o disco, ele encolhe na horizontal até virar uma linha e volta a abrir. A imagem
do lado novo é trocada por um temporizador no meio da animação (350 ms); quando o
temporizador e a animação não coincidem, a troca aparece como um salto.

## Decisão

O disco passa a ter duas faces (lado A na frente, lado B no verso) e gira 180° no próprio
eixo vertical, sempre no mesmo sentido, levantando levemente durante o giro, como um
disco virado na mão. A face visível é decidida pela geometria (verso escondido), não por
temporizador. Continua fiel ao Figma, em que o disco fica de lado (“Flip 1”) antes de
mostrar o outro lado.

Preserva: o momento da troca dos textos, cores, painel de Noxus e faixa do Spotify (meio
do giro); a rotação do disco enquanto toca, no sentido horário nos dois lados; tudo das
especificações 001 e 002.

## Critérios de aceitação

- **AC-01:** o disco tem as duas faces no documento; depois de virar, a face B fica de
  frente e a face A de costas; o giro dura 0,7 s.
- **AC-02:** virar duas vezes volta a mostrar a face A, girando no mesmo sentido.
- **AC-03:** com `prefers-reduced-motion: reduce`, o disco troca de lado sem animação.
- **AC-04:** os testes das especificações 001 e 002 continuam passando.

## Evidência

Teste: `tests/e2e/record-flip.spec.ts`.

- **Antes da mudança:** 3 falhas (sem `.record__face`; sem `.record__flipper` para medir o giro).
- **Depois:** `npm run check` sem erros (36 arquivos); `npm run build` com 3 páginas;
  `npx playwright test` com **17 aprovados** (9 da 001, 5 da 002, 3 da 003), em duas
  rodadas seguidas.
- **No navegador (1440 px):** o cosseno do giro vai de 1 a -1 em ~0,6 s, passando por 0,67 e
  -0,4; o disco sobe até ~18 px no meio; o tema troca para o lado B com o disco de lado (~0,35 s).
- **Ajuste durante a implementação:** com movimento reduzido, a transição quase zero não
  terminava antes da troca de estado; o giro passou a usar `transition: none` nesse caso.

Pendente: ver o giro em um navegador real com a animação em velocidade normal (o painel de
preview do app captura poucos quadros por segundo).
