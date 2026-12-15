# Plano de desenvolvimento com Claude Code

Dec 12, 2026 · @Igor

O motor de análise de crédito é construído em seis bolts do AI-DLC, com o Claude Code propondo e você aprovando cada plano antes de qualquer código.

## Preparação (Bolt 0)

O Bolt 0 deixa o repositório pronto para o Claude Code trabalhar com contexto, comandos de verificação e regras de segurança, antes de qualquer funcionalidade.

1. Crie o repositório público `credit-analysis-engine` com um README de uma linha, `.gitignore` de Node e licença MIT.
2. Monte o esqueleto: monorepo com `apps/api` (NestJS), `apps/worker` (Lambda), `packages/rules` (motor de regras puro, sem dependência de framework) e `infra/` (AWS CDK).
3. Suba o PostgreSQL local com `docker compose` e deixe os comandos `lint`, `typecheck` e `test` funcionando, mesmo sem testes ainda.
4. Abra o Claude Code na raiz e rode `/init`. Ele gera um CLAUDE.md a partir do código; o trabalho depois é mais cortar do que escrever. A documentação recomenda ficar [abaixo de 200 linhas](https://code.claude.com/docs/en/memory.md).
5. Deixe no CLAUDE.md só o que o Claude não descobre lendo o código:

```markdown
# Motor de análise de crédito
Projeto construído com AI-DLC. Artefatos de cada fase em docs/aidlc/.

## Comandos
- Instalar: pnpm install
- Banco local: docker compose up -d
- Verificar: pnpm lint && pnpm typecheck && pnpm test

## Regras de domínio
- Multi-tenant: toda tabela tem tenant_id e nenhuma consulta roda sem ele.
- packages/rules não importa NestJS, AWS nem banco.
- Regras de cliente nunca são avaliadas com eval.

## Forma de trabalho
- Planeje antes de editar e espere aprovação do plano.
- Toda decisão de arquitetura vira um ADR em docs/adr/.
```

## Estrutura da pasta .claude

Cada peça tem um papel diferente. O CLAUDE.md e as regras são orientações que o Claude pode julgar não se aplicarem. O que não pode ter exceção vai em hook ou em regra de bloqueio, que o Claude Code executa sempre.

```text
.claude/
  settings.json           permissões e hooks do projeto (vai para o Git)
  settings.local.json     ajustes só seus (fica fora do Git)
  rules/
    api.md                convenções de NestJS, só para apps/api/**
    rules-engine.md       motor puro e testado, só para packages/rules/**
    database.md           tenant_id, migrações e índices
  skills/
    aidlc-bolt/SKILL.md   o ciclo de um bolt, passo a passo
    adr/SKILL.md          como registrar uma decisão
  agents/
    reviewer.md           revisor que só lê (Read, Grep, Glob)
    test-engineer.md      escreve testes antes do código
.mcp.json                 ferramentas externas, se precisar
```

- **Regras por pasta:** um arquivo em `.claude/rules/` com filtro `paths:` só entra no contexto quando o Claude mexe naquela parte do código.
- **Skills:** procedimentos salvos em `.claude/skills/<nome>/SKILL.md`. Com `disable-model-invocation: true`, só você dispara a skill, digitando `/nome`.
- **Subagente revisor:** com `tools: Read, Grep, Glob` ele não consegue editar nada, e esse limite é garantido pelo Claude Code.
- **Hooks em `.claude/settings.json`:** um `Stop` que roda `pnpm typecheck && pnpm test` e devolve o erro se falhar; um `PreToolUse` que bloqueia edição em migrações já aplicadas; um `PostToolUse` que formata cada arquivo editado.
- **Regra de bloqueio:** negar leitura de `.env` e de qualquer arquivo de credenciais.

Referências: [boas práticas](https://code.claude.com/docs/en/best-practices.md), [hooks](https://code.claude.com/docs/en/hooks-guide.md), [skills](https://code.claude.com/docs/en/skills.md), [subagentes](https://code.claude.com/docs/en/sub-agents.md).

## O ciclo de cada bolt

Todo bolt segue os mesmos sete passos, e cada um começa numa sessão limpa.

1. **Sessão nova.** Rode `/clear` para o bolt não carregar o histórico do anterior.
2. **Entrevista.** Peça ao Claude para te entrevistar até conseguir escrever a especificação do bolt em `docs/aidlc/bolt-N/spec.md`. É o Mob Elaboration do AI-DLC, só que com você como time.
3. **Plano.** Em outra sessão limpa, use o modo de planejamento (o `Shift+Tab` alterna entre os modos) e peça um plano a partir do spec. Corrija o plano antes de liberar qualquer edição.
4. **Testes primeiro.** O subagente `test-engineer` escreve os testes a partir dos critérios do spec, e eles devem falhar.
5. **Implementação.** O Claude implementa até os testes passarem. O hook `Stop` impede que ele encerre com typecheck ou testes quebrados.
6. **Revisão independente.** Rode `/code-review`, que revisa o diff num subagente que não viu a conversa, ou use o subagente `reviewer` apontando para o spec.
7. **Registro.** Escreva o ADR de cada decisão, anote no diário onde você discordou da IA e quanto tempo o bolt levou, e faça o commit.

Se o Claude errar a mesma coisa duas vezes, não corrija pela terceira: rode `/clear` e escreva um prompt melhor com o que aprendeu.

## Os seis bolts

Cada bolt cabe em horas ou poucos dias. O prompt inicial abre o passo 2 do ciclo.

| Bolt | Objetivo | Prompt inicial | Entregável |
| --- | --- | --- | --- |
| 1 · Inception | Transformar a intenção em requisitos e unidades | “Quero analisar contratos de crédito automaticamente, com regras configuráveis por cliente e decisões explicadas. Me entreviste até conseguir escrever os requisitos e as unidades de trabalho em docs/aidlc/inception/.” | Requisitos, perguntas e respostas, unidades U1 a U5 |
| 2 · U1 + U2 | Tenants, chaves de API, configuração versionada e API de contratos | “Leia docs/aidlc/inception/ e me entreviste sobre o modelo de dados multi-tenant, as chaves de API, a configuração versionada e a API de contratos.” | Schema PostgreSQL, migrações, autenticação por chave de API, API administrativa, API com outbox e testes de integração |
| 3 · U3 | Motor de regras puro | “Vamos especificar o motor de regras de packages/rules: formato do JSON, operadores e o que acontece com regras inválidas.” | Interpretador sem eval, testes de cada operador, validação das regras ao salvar a configuração |
| 4 · U4 | Worker, fila, bureau simulado e decisão automática | “Me entreviste sobre o worker: idempotência, retries, DLQ, o contrato do bureau simulado e como a decisão automática é salva e explicada.” | Lambda consumindo a fila, bureau fake, decisão automática com explicação, testes |
| 5 · U5 | Análise manual, revisão e webhook | “Vamos especificar a cadeia de análise manual, a revisão de reprovações automáticas e o envio dos eventos ao cliente por webhook.” | Cadeia de aprovação, revisão (LGPD), pendência, webhook assinado com retry, testes |
| 6 · Operations | Infra, deploy e observabilidade | “Planeje a infraestrutura no AWS CDK dentro do free tier e me mostre o custo estimado antes de qualquer deploy.” | Stack CDK, pipeline no GitHub Actions, traces com OpenTelemetry, jobs agendados de pendência e retenção, alarme SNS por e-mail |

No Bolt 6, nenhum `cdk deploy` roda sem a sua aprovação: deixe uma regra de bloqueio ou um hook para esse comando.

## Registro de decisões

Mantenha um arquivo `docs/aidlc/diario.md` com uma entrada por bolt:

```markdown
## Bolt N · [data]
- Tempo gasto: [horas]
- O que a IA propôs de bom:
- Onde eu discordei e por quê:
- O que os testes ou a revisão pegaram:
```

A retrospectiva final usa os tempos e números do diário.

## Critérios de pronto de cada bolt

Um bolt só termina quando todos os itens abaixo estão marcados.

- [ ] Spec do bolt aprovado em `docs/aidlc/bolt-N/`
- [ ] Lint, typecheck e testes passando localmente e no CI
- [ ] Revisão independente feita e apontamentos resolvidos
- [ ] ADR escrito para cada decisão de arquitetura
- [ ] Nenhuma consulta ao banco sem `tenant_id`
- [ ] Entrada do bolt no diário, com tempo e discordâncias
