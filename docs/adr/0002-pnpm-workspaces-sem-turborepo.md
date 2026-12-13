# 0002. pnpm workspaces sem Turborepo

- Status: Aceito
- Data: 2026-12-12
- Bolt: 0

## Contexto

O monorepo começa com quatro pacotes (`apps/api`, `apps/worker`, `packages/rules` e `infra`) e builds que levam segundos. Precisamos rodar lint, typecheck e test em todos os pacotes com um comando na raiz.

## Decisão

Usar pnpm workspaces com scripts recursivos na raiz (`pnpm -r typecheck`, `pnpm -r test`, `pnpm -r build`). O lint roda uma vez na raiz com um único `eslint.config.js`.

## Alternativas consideradas

- **Turborepo ou Nx:** cache e grafo de tarefas compensam em monorepos grandes ou com builds lentos. Aqui seriam uma ferramenta e uma configuração a mais sem ganho visível.
- **npm ou Yarn workspaces:** o pnpm tem `node_modules` estrito, que impede um pacote de importar uma dependência que não declarou. Isso protege o isolamento de `packages/rules`.

## Consequências

- Menos configuração e nenhuma camada de cache para depurar.
- Os pacotes rodam sempre do zero. Rever esta decisão se a verificação completa passar de cerca de um minuto, por exemplo no CI do Bolt 6.
- O pnpm 11 bloqueia scripts de instalação por padrão: novas dependências que precisam deles entram em `allowBuilds` com `pnpm approve-builds <pacote>`.
