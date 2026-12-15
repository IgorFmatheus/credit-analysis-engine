# Diário do projeto

Uma entrada por bolt.

## Bolt 0 · 2026-12-12

- Tempo gasto: 6 horas
- O que a IA propôs de bom:
  - Transformar a regra "packages/rules não importa NestJS, AWS nem banco" em erro de lint, em vez de deixá-la só no CLAUDE.md.
  - Bloquear `cdk deploy`/`destroy`/`bootstrap` e o acesso a `.env` com um hook já no Bolt 0, não só no Bolt 6.
  - Um banco `credit_analysis_test` separado para os testes de integração, criado por script no compose.
  - Limite de 3 tentativas no hook `Stop`, para um erro sem solução não prender a sessão num loop.
- Onde eu discordei e por quê: aprovei todas as propostas durante o bolt; revendo depois, discordo de oito decisões:
  1. Lint sem informação de tipos: isso provavelmente vai gerar um bug e é algo a ser evitado.
  2. `packages/rules` consumido pela pasta `dist/`: vai gerar atrito no Bolt 2.
  3. Imports misturados entre CommonJS e ESM: o monorepo deveria ter um único padrão.
  4. Vitest em vez de Jest no NestJS: vai gerar trabalho a mais no futuro, porque os padrões e exemplos do Nest usam Jest.
  5. PostgreSQL 19: quero uma versão com compatibilidade já confirmada na AWS e no RDS.
  6. O CLAUDE.md não seguiu o processo do plano. O plano manda rodar o `/init`, ver o que ele gera e cortar. A IA escreveu o arquivo direto, com o que sabia da sessão, e eu perdi a experiência de decidir o que cortar.
  7. As regras por pasta já tomam decisões do Bolt 1. A regra da API diz que o `tenant_id` vem do contexto autenticado, mas a autenticação ainda não foi discutida. A do motor exige erro tipado e explicação em cada decisão. Isso deveria sair da entrevista do Bolt 1.
  8. O `reviewer` não roda Bash, então não vê o `git diff` sozinho e depende de receber a lista de arquivos alterados. O plano pedia essas três ferramentas, mas a limitação não foi discutida.
- O que os testes ou a revisão pegaram:
  - O pnpm instalou o TypeScript 7, incompatível com o typescript-eslint: fixado em 6.0 (ADR 0003).
  - O TypeScript 6 parou de carregar `@types/*` sozinho, e o typecheck passava por acaso enquanto o build da API quebrava.
  - O comando de "rodar um teste" com `--` ignorava silenciosamente o filtro `-t`; corrigido no CLAUDE.md.
  - O teste do hook de segredos pegou um caminho do Windows (`apps\api\.env.local`) que passava pelo filtro.
  - O próprio hook de `cdk deploy` bloqueou o comando que gerava seus casos de teste: prova de que ele já estava ativo.

### Correções da revisão · 2026-12-14

Spec em `docs/aidlc/bolt-0/correcoes.md`.

1. **Lint com tipos:** `recommendedTypeChecked` com `projectService`, e `no-floating-promises` e `no-misused-promises` como erro. Um `tsconfig.json` na raiz cobre `eslint.config.js` e `.claude/hooks/`. O lint novo achou 50 erros, quase todos nos hooks: o JSON do stdin chegava como `any`. Agora ele é tipado com JSDoc, e o contador do hook `Stop` é validado em vez de confiar no `JSON.parse`. Um cast de JSDoc em volta de `JSON.parse` não convence o `no-unsafe-assignment`, porque o ESTree descarta os parênteses.
2. **rules pelo código-fonte:** condição `@credit-analysis-engine/source` no `exports` (ADR 0007). Typecheck e testes da API e do worker passam com o `dist/` do motor apagado. A API expõe `rulesEngine` no `/health`, e o worker o registra no log de cada lote.
3. **ESM na API:** `"type": "module"` e imports com `.js` (ADR 0005). Depois do build, `GET /health` responde `{"status":"ok","rulesEngine":"0.0.0"}`.
4. **Jest na API:** Jest 30 em ESM com `@swc/jest` e `@jest/globals` (ADR 0004, substitui parcialmente o 0001). O `@parcel/watcher`, que vem com o Jest, ficou como `false` em `allowBuilds`.
5. **PostgreSQL 18:** a major mais nova em suporte padrão no RDS e coberta pelo free tier. O 19 só existe em preview (ADR 0006, com as fontes). A imagem 18 se recusa a subir sobre o volume do 19 (encontra `/var/lib/postgresql/19/docker`). Conferi que os dois bancos estavam vazios e rodei `pnpm db:reset`, que subiu o 18.7 com `credit_analysis` e `credit_analysis_test`, e os dados persistiram depois de um `db:down` e `db:up`. Quem tinha o volume do 19 roda `pnpm db:reset` uma vez.
6. **CLAUDE.md pelo `/init`:** rodei o `/init` numa sessão limpa em 2026-12-15. Como o CLAUDE.md já existia, ele não gerou um arquivo novo: comparou o atual com o repositório e sugeriu cinco mudanças. Aceitei quatro e cortei uma:
   - Aceita: o "Verificar" passou a rodar tudo o que o job `verify` do CI roda (`format:check`, `build` e `cdk synth`), não só lint, typecheck e testes.
   - Aceita em parte: das regras por pasta, entraram o `import` em vez de `import type` nas classes injetadas da API e o `pnpm db:reset` depois de mudar `docker/postgres/init/`, além de uma linha apontando para `.claude/rules/`. Cortei a regra de usar `credit_analysis_test` nos testes de integração, porque ela é do Bolt 2 e o CLAUDE.md já diz para que serve esse banco.
   - Aceita: o hook `PostToolUse` roda o Prettier em cada arquivo editado.
   - Aceita: uma linha sobre os subagentes `test-engineer` e `reviewer`.
   - Cortada: registrar as versões de Node (24) e pnpm (11), que já estão em `.nvmrc`, `engines` e `packageManager`.

   As armadilhas de CommonJS e Vitest na API já tinham sido corrigidas antes.

7. **Regras por pasta:** saíram a origem do `tenant_id` (`api.md`) e o erro tipado e a explicação de cada decisão (`rules-engine.md`). A `api.md` ganhou as armadilhas de Jest em ESM.
8. **reviewer:** escolhido o Bash restrito em vez de receber a lista de arquivos. Um hook no frontmatter do agente (`.claude/hooks/reviewer-git-only.mjs`) só deixa passar `git diff`, `git log`, `git show` e `git status`, um comando por vez, sem pipes, redirecionamentos, `--output`, `--ext-diff` nem `--textconv`. A permissão por padrão (`Bash(git diff:*)`) no campo `tools` do agente não está documentada, e regras em `settings.json` valeriam para a sessão inteira, não só para o revisor. Testado com 16 comandos permitidos e bloqueados.

9. **Ambiente reproduzível** (incluído em 2026-12-15, depois do `/init`): o `devEngines.runtime` fixa o Node 24.24.0 e o pnpm o baixa e roda todo script com ele. O `.nvmrc` tem a mesma versão para o CI e para o `node` direto no terminal. A imagem ficou em `postgres:18.7-alpine`, com o Dependabot propondo as minors, e o `pnpm bootstrap` instala e sobe o banco (ADR 0008). A documentação disponível do pnpm já era a do 12, então testei antes numa pasta separada no 11.9.0: o Node vai para o lockfile com o checksum de cada plataforma e vale também em `pnpm -r` e `--filter`, mas o 11 não intercepta o `node` digitado direto no terminal.

- O que os testes ou a revisão pegaram:
  - O `node_modules` ainda apontava para a store do diretório antigo do repositório (`analise-financeira`); foi preciso reinstalar.
  - O hook de `cdk deploy` bloqueou, de novo, um comando só porque o texto passado a ele citava o comando. Na terceira vez, o commit do ambiente reproduzível citava o script novo de preparação e, no mesmo comando, `infra/cdk.json`; o título do commit precisou evitar o nome do script.
  - Com o `devEngines.runtime`, o npm passou a ler o pin mas não baixa o Node: `npx` e `npm` no terminal falham com `EBADDEVENGINES` quando o Node do sistema é outro (aqui, 24.10.0). Os scripts do pnpm não são afetados; o ADR 0008 e o CLAUDE.md mandam usar `pnpm exec`.
  - O PR #2 foi mergeado antes da revisão independente. Reescrever a `main` exigiria desligar o `enforce_admins` da proteção, e o modo automático do Claude Code negou esse passo; a `main` foi revertida pelo PR #3 e as mesmas mudanças voltaram no PR #4.
  - O `/code-review` do PR #4 fez seis apontamentos:
    - Corrigido: o handler do worker tinha deixado de ser `async` para agradar o `require-await`, e o runtime `nodejs24.x` não aceita handler no estilo callback. Agora ele devolve uma Promise, e o teste confere isso (falhou antes da correção).
    - Corrigido: o hook `Stop` não via arquivos dentro de pastas novas não rastreadas (`git status --porcelain` lista só a pasta). Agora usa `--untracked-files=all`.
    - Corrigido: os tipos JSDoc dos hooks nunca eram checados. O `tsconfig.json` da raiz ganhou `checkJs` e entrou no `pnpm typecheck`, o que achou um `error.message` sem checar o tipo do erro em `format-file.mjs`.
    - Corrigido: o `reviewer` comparava com uma `main` local, que não existe num clone novo; agora usa `origin/main`.
    - Descartado: contornar o hook do `reviewer` com opções abreviadas (`--outp`, `--ext`). No git 2.51 as opções de diff não aceitam abreviação, e os dois comandos falham. Drivers externos e textconv rodam por padrão no `git diff`, mas dependem de configuração local do git, fora do repositório.
    - Descartado: devolver a `api.md` a regra da origem do `tenant_id`. Ela saiu de propósito pelo critério 7 e volta na entrevista do Bolt 1.

## Bolt 1 · 2026-12-15

Spec em `docs/aidlc/bolt-1/spec.md`; requisitos, perguntas e respostas e unidades em `docs/aidlc/inception/`.

- Tempo gasto: 2 horas
- O que a IA propôs de bom:
  - Um esquema de campos por tenant, validado na entrada, em vez de campos fixos de um setor (ADR 0010).
  - Configuração versionada, com o contrato preso às versões com que foi analisado (ADR 0011).
  - Fechar as seis perguntas em aberto antes do plano: retenção, revisão (LGPD, art. 20), prazo da análise manual, canal de alerta, retry do webhook e rotação da chave de API.
  - Levar a decisão automática para U4, junto do worker que chama o motor, e dar à cadeia manual um lugar explícito em U5.
- Onde eu discordei e por quê:
  1. Bureau indisponível: a IA propôs mandar o contrato para análise manual; eu quis reprovar com o motivo "dados do bureau indisponíveis" e alertar quem opera o sistema a cada erro, inclusive em cada retry.
  2. Prazo da análise automática: a IA propôs 1 minuto no p95; fixei 15 minutos.
  3. Canal de alerta: a IA propôs deixar o tópico SNS pronto para Slack ou PagerDuty; basta o e-mail.
- O que os testes ou a revisão pegaram (subagente `reviewer`, 12 apontamentos, nenhum bloqueante, todos resolvidos):
  - A regra de que o `tenant_id` vem da chave de API não cobria a API administrativa, o worker nem os jobs. Agora as regras por pasta tratam os três casos.
  - `api.md` ainda dizia que a API avalia o contrato, o que contradiz a decisão automática no worker.
  - O spec fixa o webhook na versão do contrato sem que isso tenha sido perguntado na entrevista. Fixado, uma troca de URL ou de segredo vazado não alcança os contratos em análise manual. A dúvida ficou em aberto para o Bolt 5.
  - Alertas, free tier e CloudWatch estavam só em U4 e U5; a retenção estava em U2 sem quem agendasse o job.
  - Extrapolações dos requisitos (validação do CPF, campos fora do esquema) viraram perguntas em aberto, e as suposições da IA ficaram registradas em `perguntas-e-respostas.md`.
