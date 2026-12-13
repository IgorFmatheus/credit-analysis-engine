# Diário do projeto

Uma entrada por bolt. É a matéria-prima dos posts da série no LinkedIn.

## Bolt 0 · 2026-12-12

- Tempo gasto: [preencher]
- O que a IA propôs de bom:
  - Transformar a regra "packages/rules não importa NestJS, AWS nem banco" em erro de lint, em vez de deixá-la só no CLAUDE.md.
  - Bloquear `cdk deploy`/`destroy`/`bootstrap` e o acesso a `.env` com um hook já no Bolt 0, não só no Bolt 6.
  - Um banco `credit_analysis_test` separado para os testes de integração, criado por script no compose.
  - Limite de 3 tentativas no hook `Stop`, para um erro sem solução não prender a sessão num loop.
- Onde eu discordei e por quê: [preencher]
- O que os testes ou a revisão pegaram:
  - O pnpm instalou o TypeScript 7, incompatível com o typescript-eslint: fixado em 6.0 (ADR 0003).
  - O TypeScript 6 parou de carregar `@types/*` sozinho, e o typecheck passava por acaso enquanto o build da API quebrava.
  - O comando de "rodar um teste" com `--` ignorava silenciosamente o filtro `-t`; corrigido no CLAUDE.md.
  - O teste do hook de segredos pegou um caminho do Windows (`apps\api\.env.local`) que passava pelo filtro.
  - O próprio hook de `cdk deploy` bloqueou o comando que gerava seus casos de teste: prova de que ele já estava ativo.
- Ideia de post: [preencher]
