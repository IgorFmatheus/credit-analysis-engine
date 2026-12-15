# 0007. packages/rules consumido pelo código-fonte

- Status: Aceito
- Data: 2026-12-14
- Bolt: 0 (correções da revisão)

## Contexto

`packages/rules` exportava só `dist/`. Para a API ou o worker passarem no typecheck e nos testes, o motor precisava ser compilado antes, e uma mudança no motor só aparecia nos consumidores depois de um novo build. A partir do Bolt 2, quando a API passa a chamar o motor, esse atrito apareceria a cada ciclo.

## Decisão

O `exports` de `packages/rules` ganha a condição customizada `@credit-analysis-engine/source`, que aponta para `src/index.ts`, antes de `types` e `default`, que continuam apontando para `dist/`. Quem lê o código-fonte:

- O typecheck: `tsconfig.base.json` declara `customConditions: ["@credit-analysis-engine/source"]`.
- O Jest da API: `testEnvironmentOptions.customExportConditions`.
- O Vitest do worker: `resolve.alias` para `packages/rules/src/index.ts`.

Os `tsconfig.build.json` zeram `customConditions`, e o build, o Node em execução e a Lambda continuam usando `dist/`. O `pnpm -r build` compila o motor antes dos consumidores, porque ele é dependência `workspace:*` deles.

## Alternativas consideradas

- **Project references do TypeScript (`tsc -b`):** resolve o typecheck, mas exige `composite`, ordem de build e não resolve os runners de teste.
- **Apontar `exports` direto para `src/*.ts`:** o Node em produção não executa TypeScript sem um loader.
- **Alias de caminho (`paths`) no tsconfig:** os runtimes não o leem, e cada ferramenta precisaria do seu alias.

## Consequências

- Typecheck e testes da API e do worker passam sem compilar o motor, e uma mudança no motor aparece na hora.
- Um pacote novo do workspace que precise do mesmo comportamento repete o padrão: a condição no `exports` e o `customConditions: []` no build.
- O worker usa um alias, não a condição: no Vite, `resolve.conditions` substitui as condições padrão em vez de somar a elas, e a configuração teria de repeti-las. São dois mecanismos que apontam para o mesmo arquivo; um pacote novo do workspace precisa de entrada nos dois.
