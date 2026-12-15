# 0004. Jest na API, Vitest no resto do monorepo

- Status: Aceito
- Data: 2026-12-14
- Bolt: 0 (correções da revisão)
- Substitui parcialmente: [0001](0001-vitest-como-runner-de-testes.md)

## Contexto

O ADR 0001 pôs Vitest em todos os pacotes, inclusive na API NestJS. Na revisão do Bolt 0, a escolha pesou contra o dia a dia: a documentação, os exemplos e os geradores do NestJS usam Jest, e cada exemplo precisaria ser traduzido. Ao mesmo tempo, a API passou a ser ESM ([0005](0005-esm-em-todo-o-monorepo.md)), e o Jest ainda trata ESM como experimental.

## Decisão

A API testa com Jest 30 em ESM nativo: o script roda `node --experimental-vm-modules node_modules/jest/bin/jest.js`, e o `@swc/jest` transforma o TypeScript emitindo os metadados de decorators de que a injeção de dependência precisa. Os testes importam a API do Jest de `@jest/globals`, sem `@types/jest`. `packages/rules`, `apps/worker` e `infra` continuam no Vitest. `pnpm test` na raiz segue rodando os dois.

## Alternativas consideradas

- **Manter Vitest na API (ADR 0001):** um runner só, mas os exemplos do Nest exigem adaptação constante.
- **Jest em todo o monorepo:** o atrito de ESM experimental se espalharia para pacotes que não ganham nada com o Jest.
- **API em CommonJS para usar o Jest sem ESM experimental:** reabriria a mistura de padrões de módulo que o ADR 0005 elimina.

## Consequências

- Os exemplos e os testes gerados pelo Nest funcionam quase sem adaptação.
- `jest.mock` não funciona em ESM, porque não há içamento de `import`. Na API, dependências são substituídas pela injeção do Nest (`overrideProvider`) ou por `jest.unstable_mockModule` seguido de `import()` dinâmico.
- O Node emite um `ExperimentalWarning` de VM Modules a cada execução.
- Duas ferramentas e duas sintaxes de mock no monorepo (`jest.fn` na API, `vi.fn` no resto).
- Revisar quando o suporte a ESM do Jest sair do modo experimental.
