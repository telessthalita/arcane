# 001 — Feedback quando o Spotify não carregar

Estado: implementado; testes automatizados aprovados, revisão humana pendente.
Especificado em 12/12/2026, antes de alterar o toca-discos.
Escolha de Thalita: mostrar claramente quando o Spotify não conseguir carregar.

## Problema e objetivo

Uma falha do player pode deixar controles esperando indefinidamente ou permitir
que o disco pareça tocar sem áudio. Queremos explicar a indisponibilidade e
oferecer acesso direto à faixa, preservando o layout e o comportamento normal.

## Escopo

Inclui carregamento da API e prontidão inicial do player, mensagem traduzida,
link externo da faixa atual e estado dos controles. Preserva lados A/B, Noxus,
créditos, reprodução normal, design da Bia e carregamento sob demanda.

Fora do escopo: autenticação, assinatura Spotify, promessa de reprodução completa,
reconexão automática, botão de tentar novamente, detecção de toda falha durante
uma reprodução já iniciada e mudanças no seletor de personagens.

## Critérios de aceitação

- **AC-01 — Erro de rede:** se o script da API falhar, mostrar mensagem amigável
  no idioma da página e um link “Abrir no Spotify”, sem expor erro técnico cru.
- **AC-02 — Espera limitada:** contar 10 segundos desde o início da tentativa
  ao aproximar a seção da tela. Se a API ou o evento `ready` do player não chegar
  nesse prazo, mostrar a mesma indisponibilidade. Não contar antes do lazy load.
- **AC-03 — Controles honestos:** durante carregamento e após falha, se houver
  faixa configurada para o lado atual, desabilitar botão principal e clique no disco.
  O disco permanece parado; não anunciar reprodução sem confirmação do player.
- **AC-04 — Alternativa:** o link abre a faixa do lado atual em nova aba com
  `rel="noopener noreferrer"`. Trocar A/B continua funcionando e atualiza o link.
  Não iniciar reprodução automaticamente ao trocar de lado.
- **AC-05 — Caminho normal:** quando o player fica pronto dentro do prazo,
  habilitar reprodução, preservar eventos de play/pause e não mostrar erro
  posteriormente por um timer antigo. Um lado sem URI mantém o modo visual existente.
- **AC-06 — Acessibilidade e idiomas:** mensagem anunciada com `role="status"`,
  link com nome acessível e alcançável por Tab; textos em pt/en/es. Em viewport
  de 390 px, mensagem e link devem permanecer visíveis e utilizáveis.
- **AC-07 — Ciclo de vida:** cancelar watchdog e observador ao desmontar;
  callbacks de uma tentativa expirada ou desmontada não reativam os controles.
  Destruir um controller que chegue depois do cancelamento.

## Decisões

- Prazo inicial de 10 segundos, configurado em uma constante e testado com relógio
  controlado. É uma decisão desta melhoria, não uma exigência da API Spotify.
- Mensagem pt: “Não foi possível carregar o player do Spotify. Você pode ouvir a faixa diretamente no Spotify.”
- Sem retry neste ciclo; recarregar a página permite uma nova tentativa.
- Feedback aparece junto ao espaço já reservado ao player, mantendo os créditos.

## Histórico

- 12/12/2026: Thalita escolheu o toca-discos em vez do exemplo provisório de
  seleção de personagens. O plano foi ajustado antes da implementação do Spotify.
