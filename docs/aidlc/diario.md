# Diário do projeto

Uma entrada por bolt. É a matéria-prima dos posts da série no LinkedIn.

## Bolt 0 · 2026-12-12

- Tempo gasto: [preencher]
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
  6. O CLAUDE.md não seguiu o processo do plano. O plano manda rodar o `/init`, ver o que ele gera e cortar. A IA escreveu o arquivo direto, com o que sabia da sessão, e eu perdi a experiência de decidir o que cortar, que era matéria-prima de post.
  7. As regras por pasta já tomam decisões do Bolt 1. A regra da API diz que o `tenant_id` vem do contexto autenticado, mas a autenticação ainda não foi discutida. A do motor exige erro tipado e explicação em cada decisão. Isso deveria sair da entrevista do Bolt 1.
  8. O `reviewer` não roda Bash, então não vê o `git diff` sozinho e depende de receber a lista de arquivos alterados. O plano pedia essas três ferramentas, mas a limitação não foi discutida.
- O que os testes ou a revisão pegaram:
  - O pnpm instalou o TypeScript 7, incompatível com o typescript-eslint: fixado em 6.0 (ADR 0003).
  - O TypeScript 6 parou de carregar `@types/*` sozinho, e o typecheck passava por acaso enquanto o build da API quebrava.
  - O comando de "rodar um teste" com `--` ignorava silenciosamente o filtro `-t`; corrigido no CLAUDE.md.
  - O teste do hook de segredos pegou um caminho do Windows (`apps\api\.env.local`) que passava pelo filtro.
  - O próprio hook de `cdk deploy` bloqueou o comando que gerava seus casos de teste: prova de que ele já estava ativo.
- Ideia de post: [preencher]
