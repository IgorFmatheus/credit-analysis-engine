# 0001. Vitest como runner de testes em todo o monorepo

- Status: Substituído parcialmente por [0004](0004-jest-na-api.md) (a API usa Jest)
- Data: 2026-12-12
- Bolt: 0

## Contexto

O monorepo mistura pacotes ESM (`packages/rules`, `apps/worker`, `infra`) com a API NestJS em CommonJS. O NestJS vem com Jest por padrão, e o Jest ainda trata ESM como experimental. Queremos um único runner, rápido, com TypeScript nativo e o mesmo comando em todos os pacotes.

## Decisão

Usar Vitest em todos os pacotes, com `vitest run --passWithNoTests` como script `test`. Na API, o `vitest.config.mts` usa `unplugin-swc`, porque o esbuild do Vitest não emite os metadados de decorators de que a injeção de dependência do NestJS precisa.

## Alternativas consideradas

- **Jest em todos os pacotes:** exige configuração de ESM experimental ou transformação para CommonJS nos pacotes ESM.
- **Jest só na API e Vitest no resto:** duas ferramentas, duas sintaxes de mock e duas configurações para manter.

## Consequências

- Um só comando e uma só API de testes no monorepo.
- Exemplos e documentação do NestJS usam Jest e precisam de adaptação, em geral trocar `jest.fn` por `vi.fn`.
- A API depende de `@swc/core`, que tem script de instalação liberado em `allowBuilds` no `pnpm-workspace.yaml`.
