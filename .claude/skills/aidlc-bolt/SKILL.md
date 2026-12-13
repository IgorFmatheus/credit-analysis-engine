---
name: aidlc-bolt
description: Conduz um bolt do AI-DLC do início ao fim (entrevista, spec, plano, testes, implementação, revisão e registro).
argument-hint: '<número do bolt>'
disable-model-invocation: true
---

# Bolt $ARGUMENTS

Siga o ciclo do bolt um passo por vez e pare para o usuário aprovar ao fim de cada passo. Os objetivos e prompts iniciais de cada bolt estão na tabela "Os seis bolts" de `docs/plano-de-desenvolvimento.md`.

1. **Sessão nova.** Se a conversa já tem histórico de outro bolt, peça ao usuário para rodar `/clear` e chamar a skill de novo.
2. **Entrevista.** Entreviste o usuário, poucas perguntas por vez, até conseguir escrever `docs/aidlc/bolt-$ARGUMENTS/spec.md` com objetivo, escopo, fora de escopo, critérios de aceitação numerados e perguntas em aberto. Mostre o spec e espere aprovação.
3. **Plano.** Recomende uma sessão limpa em modo de planejamento (`Shift+Tab`) a partir do spec. Não edite código antes do plano aprovado.
4. **Testes primeiro.** Use o subagente `test-engineer` para escrever os testes a partir dos critérios do spec. Confirme que eles falham pelo motivo certo.
5. **Implementação.** Implemente até os testes passarem. O hook `Stop` não deixa encerrar com typecheck ou testes quebrados.
6. **Revisão independente.** Sugira `/code-review` ou use o subagente `reviewer` apontando para o spec. Resolva os apontamentos.
7. **Registro.** Use a skill `adr` para cada decisão de arquitetura, peça ao usuário os dados da entrada no `docs/aidlc/diario.md` e faça o commit (Conventional Commits, sem trailer de IA).

Se o mesmo erro acontecer duas vezes, pare e sugira `/clear` com um prompt melhor, em vez de corrigir pela terceira vez.

## Critérios de pronto

- [ ] Spec do bolt aprovado em `docs/aidlc/bolt-$ARGUMENTS/`
- [ ] Lint, typecheck e testes passando localmente e no CI
- [ ] Revisão independente feita e apontamentos resolvidos
- [ ] ADR escrito para cada decisão de arquitetura
- [ ] Nenhuma consulta ao banco sem `tenant_id`
- [ ] Entrada do bolt no diário, com tempo e discordâncias
- [ ] Post do bolt rascunhado

## Entrada do diário

```markdown
## Bolt N · [data]

- Tempo gasto: [horas]
- O que a IA propôs de bom:
- Onde eu discordei e por quê:
- O que os testes ou a revisão pegaram:
- Ideia de post:
```
