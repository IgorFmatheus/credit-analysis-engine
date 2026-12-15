# Registro de decisões de arquitetura

Cada decisão de arquitetura vira um ADR numerado nesta pasta (veja a skill `adr` em `.claude/skills/adr/`). ADRs não são apagados: uma decisão revista recebe um ADR novo que substitui o antigo.

| ADR                                                      | Decisão                                         | Status                            | Bolt |
| -------------------------------------------------------- | ----------------------------------------------- | --------------------------------- | ---- |
| [0001](0001-vitest-como-runner-de-testes.md)             | Vitest como runner de testes em todo o monorepo | Substituído parcialmente por 0004 | 0    |
| [0002](0002-pnpm-workspaces-sem-turborepo.md)            | pnpm workspaces sem Turborepo                   | Aceito                            | 0    |
| [0003](0003-typescript-fixado-em-6-0.md)                 | TypeScript fixado em 6.0                        | Aceito                            | 0    |
| [0004](0004-jest-na-api.md)                              | Jest na API, Vitest no resto do monorepo        | Aceito                            | 0    |
| [0005](0005-esm-em-todo-o-monorepo.md)                   | ESM em todo o monorepo                          | Aceito                            | 0    |
| [0006](0006-postgresql-18.md)                            | PostgreSQL 18 no ambiente local                 | Aceito                            | 0    |
| [0007](0007-rules-consumido-pelo-codigo-fonte.md)        | packages/rules consumido pelo código-fonte      | Aceito                            | 0    |
| [0008](0008-ambiente-de-desenvolvimento-reproduzivel.md) | Ambiente de desenvolvimento reproduzível        | Aceito                            | 0    |
| [0009](0009-autenticacao-por-chave-de-api.md)            | Autenticação dos tenants por chave de API       | Aceito                            | 1    |
| [0010](0010-esquema-de-contrato-por-tenant.md)           | Esquema de contrato por tenant                  | Aceito                            | 1    |
| [0011](0011-versionamento-da-configuracao-do-tenant.md)  | Versionamento da configuração do tenant         | Aceito                            | 1    |
