# 0003. TypeScript fixado em 6.0

- Status: Aceito
- Data: 2026-12-12
- Bolt: 0

## Contexto

Na criação do monorepo, a versão mais recente do TypeScript era a 7.0, o compilador nativo. O typescript-eslint 8.75 declara suporte a `typescript >=4.8.4 <6.1.0`, e `pnpm peers check` acusou o conflito.

## Decisão

Fixar `typescript` em `~6.0` na raiz e declarar `"types": ["node"]` no `tsconfig.base.json`. O TypeScript 6 deixou de carregar automaticamente os pacotes `@types/*`; sem a declaração, o build da API falhava em `process`, enquanto o typecheck passava só porque o `vitest.config` puxava os tipos de forma indireta.

## Alternativas consideradas

- **TypeScript 7 sem typescript-eslint:** perderíamos as regras de lint para TypeScript, incluindo a regra que isola `packages/rules`.
- **TypeScript 7 ignorando o peer range:** o typescript-eslint usa a API interna do compilador, e quebras apareceriam no lint em vez de na instalação.

## Consequências

- O lint e o compilador ficam em versões compatíveis e verificadas.
- Não aproveitamos ainda a velocidade do compilador nativo.
- Revisar quando o typescript-eslint publicar suporte ao 7.x: atualizar os dois juntos e rodar `pnpm peers check`.
