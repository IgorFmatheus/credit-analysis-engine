# 0008. Ambiente de desenvolvimento reproduzível

- Status: Aceito
- Data: 2026-12-15
- Bolt: 0 (correções da revisão)

## Contexto

Todo dev que clona o repositório deveria rodar o projeto com as mesmas versões que o CI. Em 2026-12-15 só o pnpm estava fixado (`packageManager: pnpm@11.9.0`, que o pnpm troca sozinho) e as dependências vinham do lockfile. O resto variava:

- Node: `.nvmrc` dizia `24` e `engines.node` dizia `>=24`, o que só gera aviso. Cada máquina rodava a 24.x que tivesse (aqui, 24.10.0) e o CI pegava a mais nova.
- PostgreSQL: a imagem `postgres:18-alpine` aceita qualquer 18.x, e cada `docker pull` podia trazer uma minor diferente.
- Preparação em passos soltos (`pnpm install`, `pnpm db:up`), fáceis de esquecer.

Conferido nesse dia: a 24.x mais nova é a 24.24.0 (LTS "Krypton", release de segurança de 2026-12-07, em `nodejs.org/dist/index.json`), e a 18.x mais nova no Docker Hub é a 18.7, a mesma minor do RDS no ADR 0006.

## Decisão

- **Node pelo pnpm:** `devEngines.runtime` no `package.json` da raiz fixa o Node `24.24.0` com `onFail: "download"`. O `pnpm install` baixa essa versão, grava no lockfile a URL e o checksum de cada plataforma e roda todo script com ela, inclusive `pnpm -r` e `pnpm --filter`. Testado no pnpm 11.9.0 antes da adoção.
- **`.nvmrc` com a mesma versão exata:** o CI (`actions/setup-node`) e o `node` digitado direto no terminal, que o pnpm 11 não intercepta, leem esse arquivo.
- **Imagem do PostgreSQL fixada na minor:** `postgres:18.7-alpine`. O Dependabot (`docker-compose`) propõe as minors novas e ignora majors, que seguem o ADR 0006.
- **Um comando para preparar:** `pnpm bootstrap` roda `pnpm install` e `pnpm db:up`.

## Alternativas consideradas

- **Dev Container:** garante também o sistema operacional, mas exige Docker e um editor compatível para o dia a dia, um custo maior do que o problema atual. Pode vir depois, somado a esta decisão.
- **`engineStrict` com `engines.node` exato:** só falharia a instalação, deixando para cada dev instalar o Node certo com nvm, fnm ou Volta. O `devEngines.runtime` resolve sozinho.
- **Volta ou mise:** mais uma ferramenta para instalar, quando o pnpm, que já é obrigatório, faz o mesmo.
- **Fixar a imagem por digest:** reprodutível até o byte, mas ilegível e trocado a cada rebuild do Alpine. A minor fixa basta para o comportamento do banco.

## Consequências

- Pré-requisitos de quem clona: Git, Docker e qualquer pnpm recente. O pnpm traz a versão fixada dele e o Node.
- Atualizar o Node é mudar `devEngines.runtime.version` e `.nvmrc` juntos e rodar `pnpm install`. Não se sabe ainda se o Dependabot atualiza o `devEngines`; revisar no primeiro PR de dependências.
- Atualizar o PostgreSQL é aceitar o PR do Dependabot, conferindo se a minor já existe no RDS.
- Comandos fora do pnpm (`node` direto, os hooks de `.claude/`) usam o Node do sistema; o `.nvmrc` com nvm ou fnm cobre esse caso.
- O npm também lê o `devEngines.runtime`, mas não baixa o Node: com outra versão no sistema, `npm` e `npx` digitados no terminal falham com `EBADDEVENGINES`. Use `pnpm exec` no lugar de `npx`. Dentro de scripts do pnpm não há problema, porque o Node fixado vem primeiro no `PATH` (o `npx tsx` da configuração do CDK em `infra/` roda assim).
