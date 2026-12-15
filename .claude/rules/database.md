---
paths:
  - '**/migrations/**'
  - '**/*.sql'
  - 'docker/postgres/**'
  - 'docker-compose.yml'
---

# Banco de dados (PostgreSQL)

- Toda tabela de dados de cliente tem `tenant_id NOT NULL`, e os índices começam por `tenant_id`.
- Nenhuma consulta roda sem filtro por `tenant_id`. Na API dos tenants, o valor vem da chave de API autenticada, nunca do corpo nem dos parâmetros da requisição; na API administrativa, da rota, com credencial de administrador; no worker e nos jobs, do registro persistido (mensagem da fila ou linha do contrato), nunca de entrada externa.
- Migração commitada é tratada como aplicada: o hook bloqueia a edição. Corrija com uma migração nova.
- Testes de integração usam o banco `credit_analysis_test` (`DATABASE_URL_TEST`), nunca o de desenvolvimento.
- O script em `docker/postgres/init/` só roda com o volume vazio; depois de mudá-lo, rode `pnpm db:reset`.
