# Modelo de uma mudança

Escolha o nível antes (veja [Quanto SDD cada mudança precisa](README.md#quanto-sdd-cada-mudança-precisa)):

- **Nível 1:** copie as quatro seções completas abaixo para `specs/NNN-nome/`.
- **Nível 2:** use só a [spec curta](#spec-curta--nível-2), num único `spec.md`.
- **Nível 3:** não precisa de spec; descreva no commit.

Substitua os campos entre colchetes e remova exemplos que não se aplicam.

## Spec curta — nível 2

```md
# NNN — [título]

Nível 2. Estado: especificado / implementado / validado. Data: [dd/mm/aaaa].

- Problema: [o que está errado, para quem].
- Decisão: [o que foi escolhido, por quem e por quê].
- AC-01: [resultado verificável].
- Fora do escopo: [o que não muda].
- Evidência: [check/build, teste se houver, conferência no navegador, pendências].
```

## spec.md — o que e por quê

- Estado: rascunho / especificado / implementado / validado (com evidências).
- Problema e pessoa afetada: [descrição concreta].
- Objetivo: [resultado observável].
- Dentro / fora do escopo: [limites].
- AC-01: Dado [contexto], quando [ação], então [resultado verificável].
- AC-02: [caso de erro ou limite].
- Acessibilidade, celular e idiomas: [critérios aplicáveis].
- Dúvidas e decisões: [alternativas, escolha, motivo e data].
- Histórico: [mudanças de requisito, antes da implementação correspondente].

## plan.md — como

- Arquivos e componentes afetados; requisitos AC atendidos.
- Estratégia de implementação e alternativas descartadas com justificativa.
- Testes necessários e como reproduzi-los.
- Riscos, compatibilidade e reversão.

## tasks.md — passos pequenos

- [ ] T1: especificação e decisões resolvidas.
- [ ] T2: teste que reproduz o problema (AC-xx).
- [ ] T3: implementação (AC-xx).
- [ ] T4: testes, build e verificações manuais aplicáveis.
- [ ] T5: registrar evidências e abrir PR.

## validation.md — evidências

| Critério | Teste ou procedimento | Resultado | Evidência |
| --- | --- | --- | --- |
| AC-01 | [comando ou passos] | Pendente | [resultado real quando executado] |

Registrar ambiente, commit de referência, comandos executados, falhas anteriores,
resultado após a mudança e limitações. Não confundir revisão de código com teste
no navegador; não confundir teste automatizado com validação por uma pessoa.
