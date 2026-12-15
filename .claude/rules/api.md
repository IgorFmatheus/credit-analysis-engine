---
paths:
  - 'apps/api/**'
---

# apps/api (NestJS)

- O pacote é CommonJS: imports relativos sem extensão, diferente dos pacotes ESM do monorepo.
- Testes usam `vitest.config.mts` com `unplugin-swc`; não troque por esbuild, que perde os metadados de decorators da injeção de dependência.
- O `tenant_id` vem do contexto autenticado da requisição, nunca do corpo, da query ou de um header livre.
- Regras de negócio da avaliação ficam em `packages/rules`; a API só carrega a regra versionada do tenant e chama o motor.
