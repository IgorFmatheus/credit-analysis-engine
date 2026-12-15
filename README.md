# credit-analysis-engine

Motor de análise de crédito multi-tenant com regras configuráveis por cliente e decisões explicadas, construído com AI-DLC e Claude Code.

## Como rodar

Pré-requisitos: Git, Docker e o pnpm (qualquer versão recente).

```sh
pnpm bootstrap
```

O comando instala as dependências e sobe o PostgreSQL local. O pnpm troca sozinho para a versão fixada em `packageManager` e baixa o Node fixado em `devEngines.runtime`, então todo script roda com as mesmas versões do CI (ADR 0008). Para usar o `node` direto no terminal, a versão está em `.nvmrc`.
