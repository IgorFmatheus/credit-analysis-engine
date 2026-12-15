# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Motor de análise de crédito

Motor multi-tenant que analisa contratos de crédito com regras configuráveis por cliente e decisões explicadas. Construído com AI-DLC em seis bolts; o plano completo está em `docs/plano-de-desenvolvimento.md` e os artefatos de cada fase vão em `docs/aidlc/`.

## Comandos

- Preparar o ambiente: `pnpm bootstrap` (instala e sobe o banco). Só instalar: `pnpm install`
- Banco local: `pnpm db:up` (espera o health check) · `pnpm db:down` · `pnpm db:reset` (apaga o volume e recria)
- Verificar (o mesmo que o job `verify` do CI): `pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm --filter @credit-analysis-engine/infra synth --quiet`
- Formatar: `pnpm format`
- Um pacote: `pnpm --filter @credit-analysis-engine/<api|worker|rules|infra> test`
- Um teste: `pnpm --filter @credit-analysis-engine/rules test src/arquivo.test.ts -t "nome do teste"` (sem `--`: o pnpm o repassa ao Vitest e o `-t` é ignorado). Na API, Jest: `pnpm --filter @credit-analysis-engine/api test src/arquivo.test.ts -t "nome"`
- CDK: `pnpm --filter @credit-analysis-engine/infra synth`. Nunca rode `cdk deploy` sem aprovação explícita.

## Arquitetura

Monorepo pnpm: `apps/api` (NestJS, contratos e clientes), `apps/worker` (Lambda que consome a fila), `packages/rules` (motor de regras puro), `infra/` (AWS CDK).

- PostgreSQL 18 local (major mais nova do RDS, ADR 0006) via `docker-compose.yml`, com dois bancos: `credit_analysis` (dev) e `credit_analysis_test` (testes de integração, criado por `docker/postgres/init/`). URLs em `.env.example`. O script de `docker/postgres/init/` só roda com o volume vazio: depois de mudá-lo, rode `pnpm db:reset`.
- Driver, ORM e migrações ainda não foram escolhidos (Bolt 2, com ADR).

## Armadilhas de configuração

- TypeScript fixado em `~6.0`: o typescript-eslint ainda não aceita o 7.x. Não atualize sem checar o peer range.
- O TS 6 não carrega `@types/*` sozinho; `tsconfig.base.json` declara `"types": ["node"]`. Tipos extras se importam explicitamente (ex.: `import type { SQSHandler } from 'aws-lambda'`).
- Todo pacote é ESM (ADR 0005), inclusive a API: imports relativos levam `.js`.
- A API testa com Jest em ESM e `@swc/jest` (ADR 0004); o resto usa Vitest. Em ESM não há `jest.mock`: use `overrideProvider` do Nest ou `jest.unstable_mockModule`. Classes injetadas por construtor entram com `import`, não `import type`, senão o metadado de DI perde o tipo.
- `packages/rules` é lido pelo código-fonte no typecheck e nos testes, pela condição `@credit-analysis-engine/source` (ADR 0007); só o build usa `dist/`.
- O ESLint usa informação de tipos: todo arquivo lintado precisa estar em um tsconfig (arquivos soltos da raiz e `.claude/hooks/` ficam no `tsconfig.json` da raiz).
- Versões fixadas (ADR 0008): o pnpm baixa o Node de `devEngines.runtime` e roda todo script com ele; `node` direto no terminal usa o do sistema, e `npx` falha com `EBADDEVENGINES` se ele não for o 24.24.0: use `pnpm exec`. Ao atualizar o Node, mude `devEngines.runtime.version` e `.nvmrc` juntos. A imagem do Postgres fica na minor exata (`18.7-alpine`).
- Dependências com script de instalação precisam estar em `allowBuilds` no `pnpm-workspace.yaml` (`pnpm approve-builds <pkg>`).

## Regras de domínio

- Multi-tenant: toda tabela tem `tenant_id` e nenhuma consulta roda sem ele.
- `packages/rules` não importa NestJS, AWS nem banco (o ESLint bloqueia em `eslint.config.js`).
- Regras de cliente nunca são avaliadas com `eval` nem `new Function`.

## Forma de trabalho

- Planeje antes de editar e espere aprovação do plano.
- Toda decisão de arquitetura vira um ADR em `docs/adr/`.
- Commits seguem Conventional Commits, sem trailer de coautoria de IA.
- A `main` é protegida: toda mudança entra por branch e PR, com o job `verify` do CI passando.
- Ciclo de cada bolt: `/aidlc-bolt N`. Subagentes: `test-engineer` escreve os testes a partir do spec antes da implementação; `reviewer` só lê e compara o diff com o spec.
- Regras por pasta em `.claude/rules/` (`api.md`, `database.md`, `rules-engine.md`) entram no contexto só ao mexer nesses caminhos.
- Hooks em `.claude/settings.json` bloqueiam encerrar com typecheck ou testes falhando (até 3 tentativas), editar migração commitada, comandos `cdk` que alteram a AWS e acesso a arquivos de credenciais por shell. Outro hook roda o Prettier em cada arquivo editado, então não é preciso rodar `pnpm format` depois de editar.
