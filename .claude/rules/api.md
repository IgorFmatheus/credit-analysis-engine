---
paths:
  - 'apps/api/**'
---

# apps/api (NestJS)

- O pacote é ESM, como o resto do monorepo: imports relativos terminam em `.js`.
- Testes usam Jest em ESM (`jest.config.js`, com `--experimental-vm-modules`) e `@swc/jest`; não troque o transformador por um que perca os metadados de decorators da injeção de dependência.
- `jest.mock` não funciona em ESM. Substitua dependências pelo Nest (`Test.createTestingModule(...).overrideProvider`) ou, para um módulo, `jest.unstable_mockModule` antes de um `import()` dinâmico.
- Importe `describe`, `it`, `expect` e `jest` de `@jest/globals`; o projeto não usa `@types/jest`.
- Classes injetadas por construtor entram com `import`, não `import type`, senão o metadado do decorator perde o tipo.
- Regras de negócio da avaliação ficam em `packages/rules`; a API só carrega a regra versionada do tenant e chama o motor.
