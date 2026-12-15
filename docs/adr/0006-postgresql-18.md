# 0006. PostgreSQL 18 no ambiente local

- Status: Aceito
- Data: 2026-12-14
- Bolt: 0 (correções da revisão)

## Contexto

O Bolt 0 subiu o PostgreSQL 19 no `docker-compose.yml`. Na AWS, o 19 só existe no ambiente de preview do Amazon RDS, e o deploy do Bolt 6 vai para o RDS. Queremos desenvolver na mesma major que vai rodar em produção.

Consulta feita em 2026-12-14 na documentação da AWS:

- [Calendário de versões do RDS for PostgreSQL](https://docs.aws.amazon.com/AmazonRDS/latest/PostgreSQLReleaseNotes/postgresql-release-calendar.html): a major mais nova em suporte padrão é a 18 (minor 18.7), com fim do suporte padrão em 28/02/2031. O 19 não aparece no calendário.
- [Versões do RDS for PostgreSQL](https://docs.aws.amazon.com/AmazonRDS/latest/PostgreSQLReleaseNotes/postgresql-versions.html): o 19 está listado só no ambiente de preview.
- [Amazon RDS Free Tier](https://aws.amazon.com/rds/free/): o plano gratuito cobre PostgreSQL nas classes `db.t3.micro` e `db.t4g.micro`, sem restrição de versão do motor na página.

## Decisão

Usar a imagem `postgres:18-alpine` no ambiente local, e PostgreSQL 18 no RDS quando a infraestrutura chegar.

## Alternativas consideradas

- **PostgreSQL 19:** mais novo, mas ainda sem disponibilidade geral no RDS, e não dá para testar localmente o que não roda em produção.
- **PostgreSQL 17:** também suportado e coberto pelo free tier, mas o fim do suporte padrão é um ano antes (28/02/2030) e não há ganho de compatibilidade.

## Consequências

- O mesmo volume continua servindo: desde o 18, a imagem grava em `/var/lib/postgresql/<major>/docker`. Quem já tinha o volume do 19 roda `pnpm db:reset` uma vez.
- Recursos exclusivos do 19 ficam fora até o RDS liberá-lo. Revisar quando o 19 entrar no calendário do RDS com suporte padrão.
