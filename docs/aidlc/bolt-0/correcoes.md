# Bolt 0 · Correções da revisão

Spec das correções que fecham o Bolt 0, a partir das oito discordâncias registradas no diário em 2026-12-12. Tudo entra num único PR, com plano aprovado antes de qualquer edição, e só depois começa o Bolt 1.

## Decisões já tomadas

- **Módulos:** ESM em todo o monorepo, inclusive `apps/api`.
- **Testes:** Jest só em `apps/api`; Vitest continua em `packages/rules`, `apps/worker` e `infra`.

## Critérios de aceitação

1. **Lint com informação de tipos.** O ESLint usa os presets `recommendedTypeChecked` do typescript-eslint, com `no-floating-promises` e `no-misused-promises` como erro. Todo arquivo lintado pertence a um tsconfig.
2. **`packages/rules` consumido pelo código-fonte.** A API e o worker importam `@credit-analysis-engine/rules` e o typecheck passa sem rodar o build do motor antes. Um teste ou uso real do import comprova isso.
3. **Um único padrão de módulos (ESM).** `apps/api` vira `"type": "module"`, com imports relativos terminando em `.js`, e sobe e responde em `GET /health`.
4. **Jest na API.** `apps/api` testa com Jest em ESM (`--experimental-vm-modules` e um transformador com metadados de decorators, como `@swc/jest`), com um teste do `HealthController` passando. `pnpm test` na raiz continua rodando todos os pacotes. Um ADR novo substitui parcialmente o ADR 0001 e registra o atrito: `jest.mock` não funciona em ESM, e a API usa a injeção de dependência do Nest (`overrideProvider`) ou `jest.unstable_mockModule`.
5. **Versão do PostgreSQL compatível com a AWS.** A versão local é uma major disponível no Amazon RDS for PostgreSQL e coberta pelo free tier, conferida na documentação da AWS na data da mudança. Volume e `pnpm db:reset` continuam funcionando. Um ADR novo registra a versão e a fonte.
6. **CLAUDE.md pelo processo do plano.** Numa sessão limpa, rodar o `/init`, comparar o que ele gera com o CLAUDE.md atual e decidir o que cortar. Anotar no diário o que o `/init` gerou e o que foi cortado.
7. **Regras por pasta sem decisões do Bolt 1.** Remover de `.claude/rules/` o que antecipa decisões ainda não tomadas: a origem do `tenant_id` (autenticação) e o formato de erro e de explicação do motor. As regras certas saem da entrevista do Bolt 1.
8. **`reviewer` vê o diff sozinho.** O subagente recebe uma forma de ler o diff sem poder editar arquivos, por exemplo Bash limitado a `git diff`, `git log` e `git show` por regra de permissão, e a instrução explica como usá-lo. A decisão entre essa opção e manter só leitura com a lista de arquivos passada pelo usuário fica registrada.
9. **Ambiente reproduzível.** Quem clona o repositório prepara tudo com um comando e roda com as mesmas versões do CI: Node exato baixado pelo pnpm, `.nvmrc` com a mesma versão e imagem do PostgreSQL fixada na minor. Um ADR novo registra a decisão. Incluído em 2026-12-15, depois do `/init`.

## Fora de escopo

- Qualquer funcionalidade de negócio (Bolt 1 em diante).
- Postgres no CI: entra no Bolt 2 com os testes de integração.

## Pronto quando

- [ ] Critérios 1 a 9 atendidos
- [ ] `pnpm lint && pnpm typecheck && pnpm test && pnpm build` passando localmente e no CI
- [x] ADRs novos para Jest na API, ESM em todo o monorepo, versão do PostgreSQL e ambiente reproduzível
- [x] Diário do Bolt 0 atualizado com as correções
